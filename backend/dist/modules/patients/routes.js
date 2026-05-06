"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const database_1 = require("../../config/database");
const errorHandler_1 = require("../../middleware/errorHandler");
const audit_1 = require("../../middleware/audit");
const auth_1 = require("../../middleware/auth");
const validation_1 = require("../../middleware/validation");
const zod_1 = require("zod");
const router = (0, express_1.Router)();
const patientSchema = zod_1.z.object({
    body: zod_1.z.object({
        mrn: zod_1.z.string().min(1),
        firstName: zod_1.z.string().min(1),
        lastName: zod_1.z.string().min(1),
        dateOfBirth: zod_1.z.string().datetime(),
        gender: zod_1.z.string(),
        phone: zod_1.z.string(),
        email: zod_1.z.string().email().optional(),
        address: zod_1.z.string().optional(),
        city: zod_1.z.string().optional(),
        state: zod_1.z.string().optional(),
        zipCode: zod_1.z.string().optional(),
        emergencyContactName: zod_1.z.string().optional(),
        emergencyContactPhone: zod_1.z.string().optional(),
        insuranceProvider: zod_1.z.string().optional(),
        insurancePolicyNumber: zod_1.z.string().optional(),
        insuranceGroupNumber: zod_1.z.string().optional(),
        preferredLanguage: zod_1.z.string().optional(),
        communicationPreference: zod_1.z.string().optional(),
        allergies: zod_1.z.array(zod_1.z.string()).optional(),
        medications: zod_1.z.array(zod_1.z.string()).optional(),
        diagnoses: zod_1.z.array(zod_1.z.string()).optional(),
        chronicConditions: zod_1.z.array(zod_1.z.string()).optional(),
        riskLevel: zod_1.z.string().optional(),
        careProgram: zod_1.z.string().optional(),
        tags: zod_1.z.array(zod_1.z.string()).optional(),
    }),
});
// Get all patients with filters
router.get('/', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { search, riskLevel, careProgram, engagementStatus, tags, page = '1', limit = '20', sortBy = 'createdAt', sortOrder = 'desc', } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;
    const where = {};
    if (search) {
        where.OR = [
            { firstName: { contains: search, mode: 'insensitive' } },
            { lastName: { contains: search, mode: 'insensitive' } },
            { mrn: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
        ];
    }
    if (riskLevel)
        where.riskLevel = riskLevel;
    if (careProgram)
        where.careProgram = careProgram;
    if (engagementStatus)
        where.engagementStatus = engagementStatus;
    if (tags)
        where.tags = { hasSome: tags.split(',') };
    const [patients, total] = await Promise.all([
        database_1.prisma.patient.findMany({
            where,
            skip,
            take: limitNum,
            orderBy: { [sortBy]: sortOrder },
            include: {
                appointments: {
                    orderBy: { scheduledDate: 'desc' },
                    take: 5,
                },
                communications: {
                    orderBy: { createdAt: 'desc' },
                    take: 5,
                },
                tasks: {
                    where: { status: { not: 'COMPLETED' } },
                    orderBy: { dueDate: 'asc' },
                    take: 5,
                },
                consents: true,
            },
        }),
        database_1.prisma.patient.count({ where }),
    ]);
    res.json({
        success: true,
        data: patients,
        meta: {
            page: pageNum,
            limit: limitNum,
            total,
            totalPages: Math.ceil(total / limitNum),
        },
    });
}));
// Get single patient (360° view)
router.get('/:id', (0, audit_1.auditLog)('READ', 'PATIENT'), (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const patient = await database_1.prisma.patient.findUnique({
        where: { id: req.params.id },
        include: {
            appointments: {
                orderBy: { scheduledDate: 'desc' },
                include: { provider: { select: { firstName: true, lastName: true } } },
            },
            communications: {
                orderBy: { createdAt: 'desc' },
                include: { sender: { select: { firstName: true, lastName: true } } },
            },
            tasks: {
                orderBy: { createdAt: 'desc' },
                include: {
                    assignee: { select: { firstName: true, lastName: true } },
                    creator: { select: { firstName: true, lastName: true } },
                },
            },
            consents: true,
            billingRecords: {
                orderBy: { dueDate: 'desc' },
            },
            auditLogs: {
                orderBy: { timestamp: 'desc' },
                take: 20,
                include: { user: { select: { firstName: true, lastName: true } } },
            },
        },
    });
    if (!patient) {
        res.status(404).json({ success: false, error: 'Patient not found' });
        return;
    }
    res.json({ success: true, data: patient });
}));
// Create patient
router.post('/', (0, auth_1.authorize)('ADMIN', 'FRONT_DESK', 'PROVIDER'), (0, validation_1.validateRequest)(patientSchema), (0, audit_1.auditLog)('CREATE', 'PATIENT'), (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const patient = await database_1.prisma.patient.create({
        data: req.body,
    });
    res.status(201).json({
        success: true,
        data: patient,
        message: 'Patient created successfully',
    });
}));
// Update patient
router.patch('/:id', (0, auth_1.authorize)('ADMIN', 'FRONT_DESK', 'PROVIDER', 'NURSE'), (0, validation_1.validateRequest)(zod_1.z.object({ body: patientSchema.shape.body.partial() })), (0, audit_1.auditLog)('UPDATE', 'PATIENT'), (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const patient = await database_1.prisma.patient.update({
        where: { id: req.params.id },
        data: req.body,
    });
    res.json({
        success: true,
        data: patient,
        message: 'Patient updated successfully',
    });
}));
// Delete patient
router.delete('/:id', (0, auth_1.authorize)('ADMIN'), (0, audit_1.auditLog)('DELETE', 'PATIENT'), (0, errorHandler_1.asyncHandler)(async (req, res) => {
    await database_1.prisma.patient.delete({
        where: { id: req.params.id },
    });
    res.json({
        success: true,
        message: 'Patient deleted successfully',
    });
}));
exports.default = router;
//# sourceMappingURL=routes.js.map