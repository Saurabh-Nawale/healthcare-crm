"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const database_1 = require("../../config/database");
const errorHandler_1 = require("../../middleware/errorHandler");
const audit_1 = require("../../middleware/audit");
const auth_1 = require("../../middleware/auth");
const router = (0, express_1.Router)();
router.get('/', auth_1.authenticate, (0, errorHandler_1.asyncHandler)(async (_req, res) => {
    const appointments = await database_1.prisma.appointment.findMany({
        orderBy: { scheduledDate: 'desc' },
        take: 50,
        include: {
            patient: { select: { id: true, firstName: true, lastName: true, mrn: true } },
            provider: { select: { id: true, firstName: true, lastName: true } },
        },
    });
    res.json({ success: true, data: appointments });
}));
router.post('/', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'FRONT_DESK', 'PROVIDER'), (0, audit_1.auditLog)('CREATE', 'APPOINTMENT'), (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const appointment = await database_1.prisma.appointment.create({
        data: req.body,
    });
    res.status(201).json({
        success: true,
        data: appointment,
        message: 'Appointment created successfully',
    });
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