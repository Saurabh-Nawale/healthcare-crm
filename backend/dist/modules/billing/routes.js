"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const errorHandler_1 = require("../../middleware/errorHandler");
const auth_1 = require("../../middleware/auth");
const mongodb_1 = require("mongodb");
const router = (0, express_1.Router)();
const getDb = async () => {
    const client = new mongodb_1.MongoClient(process.env.DATABASE_URL);
    await client.connect();
    return { client, db: client.db() };
};
/**
 * @route GET /api/billing
 * @desc Get all bills for the authenticated patient or all bills for admin
 */
router.get('/', auth_1.authenticate, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { role, email } = req.user;
    const { client, db } = await getDb();
    try {
        let query = {};
        if (role === 'PATIENT') {
            // Find the patient by email
            const patient = await db.collection('patients').findOne({ email });
            if (!patient) {
                res.json({ success: true, data: [] });
                return;
            }
            query = { patient_id: patient._id };
        }
        else if (role !== 'ADMIN' && role !== 'SUPER_ADMIN' && role !== 'BILLING') {
            res.status(403).json({ success: false, error: 'Access denied' });
            return;
        }
        const rawBills = await db.collection('billing_records')
            .find(query)
            .sort({ due_date: -1 })
            .toArray();
        // Normalize fields for the frontend
        const bills = rawBills.map((b) => ({
            id: b._id.toString(),
            patientId: b.patient_id?.toString() ?? '',
            amount: b.amount,
            balance: b.balance,
            description: b.description,
            serviceDate: b.service_date,
            dueDate: b.due_date,
            status: b.status,
            createdAt: b.created_at,
            updatedAt: b.updated_at,
        }));
        res.json({ success: true, data: bills });
    }
    finally {
        await client.close();
    }
}));
/**
 * @route POST /api/billing
 * @desc Generate a bill for a patient from the admin billing screen
 */
router.post('/', auth_1.authenticate, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    if (!['ADMIN', 'SUPER_ADMIN', 'BILLING'].includes(req.user.role)) {
        res.status(403).json({ success: false, error: 'Access denied' });
        return;
    }
    const { patientId, amount, description, serviceDate, dueDate } = req.body;
    if (typeof patientId !== 'string' || !mongodb_1.ObjectId.isValid(patientId)) {
        res.status(400).json({ success: false, error: 'Valid patient ID is required' });
        return;
    }
    if (typeof amount !== 'number' || amount <= 0) {
        res.status(400).json({ success: false, error: 'Amount must be greater than zero' });
        return;
    }
    if (typeof description !== 'string' || !description.trim()) {
        res.status(400).json({ success: false, error: 'Description is required' });
        return;
    }
    const serviceDateValue = serviceDate ? new Date(serviceDate) : new Date();
    const dueDateValue = dueDate ? new Date(dueDate) : new Date();
    if (!dueDate) {
        dueDateValue.setDate(dueDateValue.getDate() + 7);
    }
    if (Number.isNaN(serviceDateValue.getTime()) || Number.isNaN(dueDateValue.getTime())) {
        res.status(400).json({ success: false, error: 'Invalid service or due date' });
        return;
    }
    const { client, db } = await getDb();
    try {
        const patientObjectId = new mongodb_1.ObjectId(patientId);
        const patient = await db.collection('patients').findOne({ _id: patientObjectId });
        if (!patient) {
            res.status(404).json({ success: false, error: 'Patient not found' });
            return;
        }
        const now = new Date();
        const newBill = {
            patient_id: patientObjectId,
            amount,
            balance: amount,
            description: description.trim(),
            service_date: serviceDateValue,
            due_date: dueDateValue,
            status: 'PENDING',
            reminder_sent: false,
            created_at: now,
            updated_at: now,
        };
        const result = await db.collection('billing_records').insertOne(newBill);
        res.status(201).json({
            success: true,
            data: {
                id: result.insertedId.toString(),
                patientId,
                amount: newBill.amount,
                balance: newBill.balance,
                description: newBill.description,
                serviceDate: newBill.service_date,
                dueDate: newBill.due_date,
                status: newBill.status,
                createdAt: newBill.created_at,
                updatedAt: newBill.updated_at,
            },
            message: 'Bill generated successfully',
        });
    }
    finally {
        await client.close();
    }
}));
/**
 * @route POST /api/billing/video-call
 * @desc Create a telehealth consultation bill when a patient starts a video call
 */
router.post('/video-call', auth_1.authenticate, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    if (req.user.role !== 'PATIENT') {
        res.status(403).json({ success: false, error: 'Only patients can start billable video calls' });
        return;
    }
    const { providerId, appointmentId } = req.body;
    if (typeof providerId !== 'string' || !mongodb_1.ObjectId.isValid(providerId)) {
        res.status(400).json({ success: false, error: 'Valid doctor ID is required' });
        return;
    }
    if (appointmentId && (typeof appointmentId !== 'string' || !mongodb_1.ObjectId.isValid(appointmentId))) {
        res.status(400).json({ success: false, error: 'Invalid appointment ID' });
        return;
    }
    const { client, db } = await getDb();
    try {
        const patient = await db.collection('patients').findOne({ email: req.user.email });
        if (!patient) {
            res.status(404).json({ success: false, error: 'Patient record not found' });
            return;
        }
        const providerObjectId = new mongodb_1.ObjectId(providerId);
        const provider = await db.collection('users').findOne({ _id: providerObjectId, role: 'DOCTOR' });
        if (!provider) {
            res.status(404).json({ success: false, error: 'Doctor not found' });
            return;
        }
        let appointmentObjectId;
        if (appointmentId) {
            appointmentObjectId = new mongodb_1.ObjectId(appointmentId);
            const appointment = await db.collection('appointments').findOne({
                _id: appointmentObjectId,
                patient_id: patient._id,
                provider_id: providerObjectId,
                type: 'TELEHEALTH',
            });
            if (!appointment) {
                res.status(404).json({ success: false, error: 'Telehealth appointment not found' });
                return;
            }
            const existingBill = await db.collection('billing_records').findOne({
                patient_id: patient._id,
                appointment_id: appointmentObjectId,
                source: 'TELEHEALTH_VIDEO_CALL',
            });
            if (existingBill) {
                res.status(200).json({
                    success: true,
                    data: {
                        id: existingBill._id.toString(),
                        patientId: existingBill.patient_id?.toString() ?? '',
                        amount: existingBill.amount,
                        balance: existingBill.balance,
                        description: existingBill.description,
                        serviceDate: existingBill.service_date,
                        dueDate: existingBill.due_date,
                        status: existingBill.status,
                        createdAt: existingBill.created_at,
                        updatedAt: existingBill.updated_at,
                    },
                    message: 'Telehealth consultation bill already exists',
                });
                return;
            }
        }
        const now = new Date();
        const dueDate = new Date(now);
        dueDate.setDate(dueDate.getDate() + 7);
        const amount = Number(process.env.TELEHEALTH_CONSULT_FEE || 500);
        const providerName = `Dr. ${provider.first_name ?? provider.firstName ?? ''} ${provider.last_name ?? provider.lastName ?? ''}`.trim();
        const newBill = {
            patient_id: patient._id,
            provider_id: providerObjectId,
            appointment_id: appointmentObjectId,
            source: 'TELEHEALTH_VIDEO_CALL',
            amount,
            balance: amount,
            description: `Telehealth video consultation with ${providerName}`,
            service_date: now,
            due_date: dueDate,
            status: 'PENDING',
            reminder_sent: false,
            created_at: now,
            updated_at: now,
        };
        const result = await db.collection('billing_records').insertOne(newBill);
        res.status(201).json({
            success: true,
            data: {
                id: result.insertedId.toString(),
                patientId: patient._id.toString(),
                amount: newBill.amount,
                balance: newBill.balance,
                description: newBill.description,
                serviceDate: newBill.service_date,
                dueDate: newBill.due_date,
                status: newBill.status,
                createdAt: newBill.created_at,
                updatedAt: newBill.updated_at,
            },
            message: 'Telehealth consultation bill created',
        });
    }
    finally {
        await client.close();
    }
}));
/**
 * @route POST /api/billing/:id/pay
 * @desc Process a payment for a specific bill (full balance)
 */
router.post('/:id/pay', auth_1.authenticate, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const { amount } = req.body;
    if (typeof amount !== 'number' || amount <= 0) {
        res.status(400).json({ success: false, error: 'Invalid payment amount' });
        return;
    }
    let billId;
    try {
        billId = new mongodb_1.ObjectId(id);
    }
    catch {
        res.status(400).json({ success: false, error: 'Invalid bill ID' });
        return;
    }
    const { client, db } = await getDb();
    try {
        const bill = await db.collection('billing_records').findOne({ _id: billId });
        if (!bill) {
            res.status(404).json({ success: false, error: 'Bill not found' });
            return;
        }
        // Security: Patients can only pay their own bills
        if (req.user.role === 'PATIENT') {
            const patient = await db.collection('patients').findOne({ email: req.user.email });
            if (!patient || bill.patient_id?.toString() !== patient._id.toString()) {
                res.status(403).json({ success: false, error: 'Access denied' });
                return;
            }
        }
        const newBalance = Math.max(0, bill.balance - amount);
        const newStatus = newBalance === 0 ? 'PAID' : (newBalance < bill.amount ? 'PARTIAL' : 'PENDING');
        await db.collection('billing_records').updateOne({ _id: billId }, {
            $set: {
                balance: newBalance,
                status: newStatus,
                updated_at: new Date(),
            },
        });
        res.json({
            success: true,
            data: {
                id,
                balance: newBalance,
                status: newStatus,
                amountPaid: amount,
            },
            message: 'Payment processed successfully',
        });
    }
    finally {
        await client.close();
    }
}));
exports.default = router;
//# sourceMappingURL=routes.js.map