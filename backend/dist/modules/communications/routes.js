"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const database_1 = require("../../config/database");
const errorHandler_1 = require("../../middleware/errorHandler");
const audit_1 = require("../../middleware/audit");
const auth_1 = require("../../middleware/auth");
const router = (0, express_1.Router)();
// Get communications with filters
router.get('/', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { patientId, channel, direction, isAutomated, page = '1', limit = '20', } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;
    const where = {};
    if (patientId)
        where.patientId = patientId;
    if (channel)
        where.channel = channel;
    if (direction)
        where.direction = direction;
    if (isAutomated !== undefined)
        where.isAutomated = isAutomated === 'true';
    const [communications, total] = await Promise.all([
        database_1.prisma.communication.findMany({
            where,
            skip,
            take: limitNum,
            orderBy: { createdAt: 'desc' },
            include: {
                patient: { select: { firstName: true, lastName: true, mrn: true } },
                sender: { select: { firstName: true, lastName: true } },
            },
        }),
        database_1.prisma.communication.count({ where }),
    ]);
    res.json({
        success: true,
        data: communications,
        meta: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
    });
}));
// Send communication
router.post('/', auth_1.authenticate, (0, audit_1.auditLog)('CREATE', 'COMMUNICATION'), (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { patientId, channel, subject, content, templateId, isAutomated } = req.body;
    // Check patient communication consent
    if (channel === 'EMAIL' || channel === 'SMS') {
        const consent = await database_1.prisma.consent.findUnique({
            where: {
                patientId_consentType: {
                    patientId,
                    consentType: 'COMMUNICATION',
                },
            },
        });
        if (!consent || !consent.granted) {
            res.status(403).json({
                success: false,
                error: 'Patient has not consented to this communication channel',
            });
            return;
        }
    }
    const communication = await database_1.prisma.communication.create({
        data: {
            patientId,
            senderId: req.user.id,
            channel,
            direction: 'OUTBOUND',
            subject,
            content,
            templateId,
            isAutomated: isAutomated || false,
            sentAt: new Date(),
        },
        include: {
            patient: { select: { firstName: true, lastName: true } },
            sender: { select: { firstName: true, lastName: true } },
        },
    });
    res.status(201).json({
        success: true,
        data: communication,
        message: 'Communication sent successfully',
    });
}));
// Get communication templates
router.get('/templates', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { category, isActive } = req.query;
    const where = {};
    if (category)
        where.category = category;
    if (isActive !== undefined)
        where.isActive = isActive === 'true';
    const templates = await database_1.prisma.communicationTemplate.findMany({
        where,
        orderBy: { category: 'asc' },
    });
    res.json({ success: true, data: templates });
}));
// Create template
router.post('/templates', (0, audit_1.auditLog)('CREATE', 'COMMUNICATION_TEMPLATE'), (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const template = await database_1.prisma.communicationTemplate.create({
        data: req.body,
    });
    res.status(201).json({
        success: true,
        data: template,
        message: 'Template created successfully',
    });
}));
exports.default = router;
//# sourceMappingURL=routes.js.map