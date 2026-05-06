import { Router } from 'express';
import { asyncHandler } from '../../middleware/errorHandler';
import { authenticate } from '../../middleware/auth';
import { ApiResponse } from '../../types';
import { MongoClient, ObjectId } from 'mongodb';

const router = Router();

const getDb = async () => {
  const client = new MongoClient(process.env.DATABASE_URL!);
  await client.connect();
  return { client, db: client.db() };
};

/**
 * @route GET /api/billing
 * @desc Get all bills for the authenticated patient or all bills for admin
 */
router.get('/', authenticate, asyncHandler(async (req, res) => {
  const { role, email } = req.user!;
  const { client, db } = await getDb();

  try {
    let query: any = {};

    if (role === 'PATIENT') {
      // Find the patient by email
      const patient = await db.collection('patients').findOne({ email });
      if (!patient) {
        res.json({ success: true, data: [] } as ApiResponse);
        return;
      }
      query = { patient_id: patient._id };
    } else if (role !== 'ADMIN' && role !== 'BILLING') {
      res.status(403).json({ success: false, error: 'Access denied' } as ApiResponse);
      return;
    }

    const rawBills = await db.collection('billing_records')
      .find(query)
      .sort({ due_date: -1 })
      .toArray();

    // Normalize fields for the frontend
    const bills = rawBills.map((b: any) => ({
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

    res.json({ success: true, data: bills } as ApiResponse);
  } finally {
    await client.close();
  }
}));

/**
 * @route POST /api/billing/:id/pay
 * @desc Process a payment for a specific bill (full balance)
 */
router.post('/:id/pay', authenticate, asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { amount } = req.body;

  if (typeof amount !== 'number' || amount <= 0) {
    res.status(400).json({ success: false, error: 'Invalid payment amount' } as ApiResponse);
    return;
  }

  let billId: ObjectId;
  try {
    billId = new ObjectId(id);
  } catch {
    res.status(400).json({ success: false, error: 'Invalid bill ID' } as ApiResponse);
    return;
  }

  const { client, db } = await getDb();

  try {
    const bill = await db.collection('billing_records').findOne({ _id: billId });

    if (!bill) {
      res.status(404).json({ success: false, error: 'Bill not found' } as ApiResponse);
      return;
    }

    // Security: Patients can only pay their own bills
    if (req.user!.role === 'PATIENT') {
      const patient = await db.collection('patients').findOne({ email: req.user!.email });
      if (!patient || bill.patient_id?.toString() !== patient._id.toString()) {
        res.status(403).json({ success: false, error: 'Access denied' } as ApiResponse);
        return;
      }
    }

    const newBalance = Math.max(0, bill.balance - amount);
    const newStatus = newBalance === 0 ? 'PAID' : (newBalance < bill.amount ? 'PARTIAL' : 'PENDING');

    await db.collection('billing_records').updateOne(
      { _id: billId },
      {
        $set: {
          balance: newBalance,
          status: newStatus,
          updated_at: new Date(),
        },
      }
    );

    res.json({
      success: true,
      data: {
        id,
        balance: newBalance,
        status: newStatus,
        amountPaid: amount,
      },
      message: 'Payment processed successfully',
    } as ApiResponse);
  } finally {
    await client.close();
  }
}));

export default router;
