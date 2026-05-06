import { Router } from 'express';
import { prisma } from '../../config/database';
import { asyncHandler } from '../../middleware/errorHandler';
import { auditLog } from '../../middleware/audit';
import { authorize } from '../../middleware/auth';
import { ApiResponse } from '../../types';
import { validateRequest } from '../../middleware/validation';
import { z } from 'zod';

const router = Router();

const patientSchema = z.object({
  body: z.object({
    mrn: z.string().min(1),
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    dateOfBirth: z.string().datetime(),
    gender: z.string(),
    phone: z.string(),
    email: z.string().email().optional(),
    address: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    zipCode: z.string().optional(),
    emergencyContactName: z.string().optional(),
    emergencyContactPhone: z.string().optional(),
    insuranceProvider: z.string().optional(),
    insurancePolicyNumber: z.string().optional(),
    insuranceGroupNumber: z.string().optional(),
    preferredLanguage: z.string().optional(),
    communicationPreference: z.string().optional(),
    allergies: z.array(z.string()).optional(),
    medications: z.array(z.string()).optional(),
    diagnoses: z.array(z.string()).optional(),
    chronicConditions: z.array(z.string()).optional(),
    riskLevel: z.string().optional(),
    careProgram: z.string().optional(),
    tags: z.array(z.string()).optional(),
  }),
});

// Get all patients with filters
router.get('/', asyncHandler(async (req, res) => {
  const {
    search,
    riskLevel,
    careProgram,
    engagementStatus,
    tags,
    page = '1',
    limit = '20',
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = req.query;

  const pageNum = parseInt(page as string);
  const limitNum = parseInt(limit as string);
  const skip = (pageNum - 1) * limitNum;

  const where: Record<string, unknown> = {};

  if (search) {
    where.OR = [
      { firstName: { contains: search as string, mode: 'insensitive' } },
      { lastName: { contains: search as string, mode: 'insensitive' } },
      { mrn: { contains: search as string, mode: 'insensitive' } },
      { email: { contains: search as string, mode: 'insensitive' } },
    ];
  }

  if (riskLevel) where.riskLevel = riskLevel;
  if (careProgram) where.careProgram = careProgram;
  if (engagementStatus) where.engagementStatus = engagementStatus;
  if (tags) where.tags = { hasSome: (tags as string).split(',') };

  const [patients, total] = await Promise.all([
    prisma.patient.findMany({
      where,
      skip,
      take: limitNum,
      orderBy: { [sortBy as string]: sortOrder },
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
    prisma.patient.count({ where }),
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
  } as ApiResponse);
}));

// Get single patient (360° view)
router.get('/:id', auditLog('READ', 'PATIENT'), asyncHandler(async (req, res) => {
  const patient = await prisma.patient.findUnique({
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
    res.status(404).json({ success: false, error: 'Patient not found' } as ApiResponse);
    return;
  }

  res.json({ success: true, data: patient } as ApiResponse);
}));

// Create patient
router.post('/', authorize('ADMIN', 'FRONT_DESK', 'PROVIDER'), validateRequest(patientSchema), auditLog('CREATE', 'PATIENT'), asyncHandler(async (req, res) => {
  const patient = await prisma.patient.create({
    data: req.body,
  });

  res.status(201).json({
    success: true,
    data: patient,
    message: 'Patient created successfully',
  } as ApiResponse);
}));

// Update patient
router.patch('/:id', authorize('ADMIN', 'FRONT_DESK', 'PROVIDER', 'NURSE'), validateRequest(z.object({ body: patientSchema.shape.body.partial() })), auditLog('UPDATE', 'PATIENT'), asyncHandler(async (req, res) => {
  const patient = await prisma.patient.update({
    where: { id: req.params.id },
    data: req.body,
  });

  res.json({
    success: true,
    data: patient,
    message: 'Patient updated successfully',
  } as ApiResponse);
}));

// Delete patient
router.delete('/:id', authorize('ADMIN'), auditLog('DELETE', 'PATIENT'), asyncHandler(async (req, res) => {
  await prisma.patient.delete({
    where: { id: req.params.id },
  });

  res.json({
    success: true,
    message: 'Patient deleted successfully',
  } as ApiResponse);
}));

export default router;
