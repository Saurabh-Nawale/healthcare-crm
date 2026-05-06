import { Router } from 'express';
import { prisma } from '../../config/database';
import { asyncHandler } from '../../middleware/errorHandler';
import { auditLog } from '../../middleware/audit';
import { ApiResponse } from '../../types';
import { authenticate, authorize } from '../../middleware/auth';

const router = Router();

router.get('/', authenticate, asyncHandler(async (req, res) => {
  const { role, id } = req.user!;
  
  let where: any = {};
  if (role === 'PATIENT') {
    const patientRecord = await prisma.patient.findFirst({
      where: { email: req.user!.email },
    });
    // If no medical record exists, they won't have appointments yet
    if (!patientRecord) {
      res.json({ success: true, data: [] } as ApiResponse);
      return;
    }
    where = { patientId: patientRecord.id };
  } else if (role === 'DOCTOR' || role === 'PROVIDER') {
    where = { providerId: id };
  }

  const appointments = await prisma.appointment.findMany({
    where,
    orderBy: { scheduledDate: 'desc' },
    take: 50,
    include: {
      patient: { select: { id: true, firstName: true, lastName: true, mrn: true } },
      provider: { select: { id: true, firstName: true, lastName: true } },
    },
  });

  res.json({ success: true, data: appointments } as ApiResponse);
}));

router.post('/', authenticate, authorize('ADMIN', 'FRONT_DESK', 'PROVIDER', 'DOCTOR', 'PATIENT'), auditLog('CREATE', 'APPOINTMENT'), asyncHandler(async (req, res) => {
  const data = { ...req.body };
  
  if (req.user!.role === 'PATIENT') {
    let patientRecord = await prisma.patient.findFirst({
      where: { email: req.user!.email },
    });

    if (!patientRecord) {
      // Use raw driver to avoid Prisma transaction requirement (P2031) on single-node MongoDB
      const { MongoClient, ObjectId } = await import('mongodb');
      const client = new MongoClient(process.env.DATABASE_URL!);
      try {
        await client.connect();
        const db = client.db();
        const patientColl = db.collection('patients');
        const newPatient = {
          first_name: req.user!.firstName,
          last_name: req.user!.lastName,
          email: req.user!.email,
          medical_record_number: `MRN-${Math.random().toString(36).substring(7).toUpperCase()}`,
          date_of_birth: new Date('1990-01-01'),
          gender: 'Not Specified',
          phone: '000-000-0000',
          created_at: new Date(),
          updated_at: new Date(),
        };
        const result = await patientColl.insertOne(newPatient);
        data.patientId = result.insertedId.toString();
      } finally {
        await client.close();
      }
    } else {
      data.patientId = patientRecord.id;
    }
  }

  // Also use raw driver for Appointment creation to avoid P2031
  const { MongoClient, ObjectId } = await import('mongodb');
  const client = new MongoClient(process.env.DATABASE_URL!);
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
    } as ApiResponse);
  } finally {
    await client.close();
  }
}));

router.patch('/:id', authenticate, authorize('ADMIN', 'FRONT_DESK', 'PROVIDER', 'NURSE'), auditLog('UPDATE', 'APPOINTMENT'), asyncHandler(async (req, res) => {
  const appointment = await prisma.appointment.update({
    where: { id: req.params.id },
    data: req.body,
  });

  res.json({
    success: true,
    data: appointment,
    message: 'Appointment updated successfully',
  } as ApiResponse);
}));

router.delete('/:id', authenticate, authorize('ADMIN'), auditLog('DELETE', 'APPOINTMENT'), asyncHandler(async (req, res) => {
  await prisma.appointment.delete({
    where: { id: req.params.id },
  });

  res.json({ success: true, message: 'Appointment deleted successfully' } as ApiResponse);
}));

export default router;
