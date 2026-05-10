"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const database_1 = require("../../config/database");
const errorHandler_1 = require("../../middleware/errorHandler");
const audit_1 = require("../../middleware/audit");
const auth_1 = require("../../middleware/auth");
const router = (0, express_1.Router)();
router.get('/', auth_1.authenticate, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { role, id } = req.user;
    let where = {};
    if (role === 'PATIENT') {
        const patientRecord = await database_1.prisma.patient.findFirst({
            where: { email: req.user.email },
        });
        // If no medical record exists, they won't have appointments yet
        if (!patientRecord) {
            res.json({ success: true, data: [] });
            return;
        }
        where = { patientId: patientRecord.id };
    }
    else if (role === 'DOCTOR' || role === 'PROVIDER') {
        where = { providerId: id };
    }
    const appointments = await database_1.prisma.appointment.findMany({
        where,
        orderBy: { scheduledDate: 'desc' },
        take: 50,
        include: {
            patient: { select: { id: true, firstName: true, lastName: true, mrn: true } },
            provider: { select: { id: true, firstName: true, lastName: true } },
        },
    });
    res.json({ success: true, data: appointments });
}));
router.post('/', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'FRONT_DESK', 'PROVIDER', 'DOCTOR', 'PATIENT'), (0, audit_1.auditLog)('CREATE', 'APPOINTMENT'), (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const data = { ...req.body };
    if (req.user.role === 'PATIENT') {
        let patientRecord = await database_1.prisma.patient.findFirst({
            where: { email: req.user.email },
        });
        if (!patientRecord) {
            // Use raw driver to avoid Prisma transaction requirement (P2031) on single-node MongoDB
            const { MongoClient } = await Promise.resolve().then(() => __importStar(require('mongodb')));
            const client = new MongoClient(process.env.DATABASE_URL);
            try {
                await client.connect();
                const db = client.db();
                const patientColl = db.collection('patients');
                const newPatient = {
                    first_name: req.user.firstName,
                    last_name: req.user.lastName,
                    email: req.user.email,
                    medical_record_number: `MRN-${Math.random().toString(36).substring(7).toUpperCase()}`,
                    date_of_birth: new Date('1990-01-01'),
                    gender: 'Not Specified',
                    phone: '000-000-0000',
                    created_at: new Date(),
                    updated_at: new Date(),
                };
                const result = await patientColl.insertOne(newPatient);
                data.patientId = result.insertedId.toString();
            }
            finally {
                await client.close();
            }
        }
        else {
            data.patientId = patientRecord.id;
        }
    }
    // Also use raw driver for Appointment creation to avoid P2031
    const { MongoClient, ObjectId } = await Promise.resolve().then(() => __importStar(require('mongodb')));
    const client = new MongoClient(process.env.DATABASE_URL);
    try {
        await client.connect();
        const db = client.db();
        const apptColl = db.collection('appointments');
        const newApt = {
            patient_id: new ObjectId(data.patientId),
            provider_id: new ObjectId(data.providerId),
            scheduled_date: new Date(data.scheduledDate),
            duration_minutes: data.durationMinutes || 30,
            status: 'SCHEDULED',
            type: data.type || 'IN_PERSON',
            notes: data.notes || '',
            created_at: new Date(),
            updated_at: new Date(),
        };
        const result = await apptColl.insertOne(newApt);
        res.status(201).json({
            success: true,
            data: {
                id: result.insertedId.toString(),
                patientId: data.patientId,
                providerId: data.providerId,
                scheduledDate: newApt.scheduled_date,
                durationMinutes: newApt.duration_minutes,
                status: newApt.status,
                type: newApt.type,
                notes: newApt.notes,
                createdAt: newApt.created_at,
                updatedAt: newApt.updated_at,
            },
            message: 'Appointment created successfully',
        });
    }
    finally {
        await client.close();
    }
}));
router.patch('/:id', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'FRONT_DESK', 'PROVIDER', 'NURSE'), (0, audit_1.auditLog)('UPDATE', 'APPOINTMENT'), (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const appointment = await database_1.prisma.appointment.update({
        where: { id: req.params.id },
        data: req.body,
    });
    res.json({
        success: true,
        data: appointment,
        message: 'Appointment updated successfully',
    });
}));
router.delete('/:id', auth_1.authenticate, (0, auth_1.authorize)('ADMIN'), (0, audit_1.auditLog)('DELETE', 'APPOINTMENT'), (0, errorHandler_1.asyncHandler)(async (req, res) => {
    await database_1.prisma.appointment.delete({
        where: { id: req.params.id },
    });
    res.json({ success: true, message: 'Appointment deleted successfully' });
}));
exports.default = router;
//# sourceMappingURL=routes.js.map