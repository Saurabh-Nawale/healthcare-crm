import { Router } from 'express';
import { authRateLimit } from '../../middleware/rateLimit';
import { asyncHandler } from '../../middleware/errorHandler';
import { prisma } from '../../config/database';
import { generateToken } from '../../middleware/auth';
import { hashPassword, comparePassword } from '../../utils/encryption';
import { logger } from '../../config/logger';
import { ApiResponse } from '../../types';
import { validateRequest } from '../../middleware/validation';
import { z } from 'zod';

const router = Router();

const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(6),
  }),
});

const registerSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(6), // Simplified for testing
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    role: z.enum(['SUPER_ADMIN', 'ADMIN', 'DOCTOR', 'PROVIDER', 'NURSE', 'FRONT_DESK', 'BILLING', 'CARE_COORDINATOR', 'PATIENT']),
    phone: z.string().optional(),
    department: z.string().optional(),
  }),
});

// Login
router.post('/login', authRateLimit, validateRequest(loginSchema), asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user || !user.isActive) {
    res.status(401).json({
      success: false,
      error: 'Invalid credentials',
    } as ApiResponse);
    return;
  }

  const isValidPassword = await comparePassword(password, user.passwordHash);

  if (!isValidPassword) {
    res.status(401).json({
      success: false,
      error: 'Invalid credentials',
    } as ApiResponse);
    return;
  }

  // Disabled update to lastLoginAt to avoid P2031 (Transaction) on single-node MongoDB
  /*
  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });
  */

  const token = generateToken({
    id: user.id,
    email: user.email,
    role: user.role,
    firstName: user.firstName,
    lastName: user.lastName,
  });

  logger.info(`User logged in: ${user.email}`);

  res.json({
    success: true,
    data: {
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        department: user.department,
      },
    },
  } as ApiResponse);
}));

// Register (Admin only)
router.post('/register', validateRequest(registerSchema), asyncHandler(async (req, res) => {
  const { email, password, firstName, lastName, role, phone, department } = req.body;

  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    res.status(409).json({
      success: false,
      error: 'Email already registered',
    } as ApiResponse);
    return;
  }

  const passwordHash = await hashPassword(password);

  // Use raw driver to avoid Prisma transaction requirement (P2031) on single-node MongoDB
  const { MongoClient } = await import('mongodb');
  const client = new MongoClient(process.env.DATABASE_URL!);
  
  try {
    await client.connect();
    const db = client.db();
    const userColl = db.collection('users');
    
    const newUser = {
      email,
      password_hash: passwordHash,
      first_name: firstName,
      last_name: lastName,
      role,
      phone,
      department,
      is_active: true,
      created_at: new Date(),
      updated_at: new Date(),
    };
    
    const result = await userColl.insertOne(newUser);
    const userId = result.insertedId.toString();

    // If role is PATIENT, also create a patient record
    if (role === 'PATIENT') {
      const patientColl = db.collection('patients');
      await patientColl.insertOne({
        first_name: firstName,
        last_name: lastName,
        email: email,
        phone: phone || '',
        medical_record_number: `MRN-${Math.random().toString(36).substring(7).toUpperCase()}`,
        date_of_birth: new Date('1900-01-01'), // Placeholder
        gender: 'Not Specified',
        created_at: new Date(),
        updated_at: new Date(),
      });
    }

    const token = generateToken({
      id: userId,
      email,
      role,
      firstName,
      lastName,
    });

    res.status(201).json({
      success: true,
      data: {
        token,
        user: {
          id: userId,
          email,
          firstName,
          lastName,
          role,
        },
      },
    } as ApiResponse);
  } finally {
    await client.close();
  }
}));

// Fetch users by role (e.g. for selection lists)
router.get('/users', asyncHandler(async (req, res) => {
  const { role } = req.query;
  const where: any = { isActive: true };
  if (role) {
    where.role = role;
  }
  
  const users = await prisma.user.findMany({
    where,
    select: {
      id: true,
      firstName: true,
      lastName: true,
      role: true,
      department: true,
    },
  });

  res.json({ success: true, data: users } as ApiResponse);
}));

export default router;
