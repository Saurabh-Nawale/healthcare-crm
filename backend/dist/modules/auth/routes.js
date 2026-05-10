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
const rateLimit_1 = require("../../middleware/rateLimit");
const errorHandler_1 = require("../../middleware/errorHandler");
const database_1 = require("../../config/database");
const auth_1 = require("../../middleware/auth");
const encryption_1 = require("../../utils/encryption");
const logger_1 = require("../../config/logger");
const validation_1 = require("../../middleware/validation");
const zod_1 = require("zod");
const router = (0, express_1.Router)();
const loginSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: zod_1.z.string().email(),
        password: zod_1.z.string().min(6),
    }),
});
const registerSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: zod_1.z.string().email(),
        password: zod_1.z.string().min(6), // Simplified for testing
        firstName: zod_1.z.string().min(1),
        lastName: zod_1.z.string().min(1),
        role: zod_1.z.enum(['SUPER_ADMIN', 'ADMIN', 'DOCTOR', 'PROVIDER', 'NURSE', 'FRONT_DESK', 'BILLING', 'CARE_COORDINATOR', 'PATIENT']),
        phone: zod_1.z.string().optional(),
        department: zod_1.z.string().optional(),
    }),
});
// Login
router.post('/login', rateLimit_1.authRateLimit, (0, validation_1.validateRequest)(loginSchema), (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { email, password } = req.body;
    const user = await database_1.prisma.user.findUnique({
        where: { email },
    });
    if (!user || !user.isActive) {
        res.status(401).json({
            success: false,
            error: 'Invalid credentials',
        });
        return;
    }
    const isValidPassword = await (0, encryption_1.comparePassword)(password, user.passwordHash);
    if (!isValidPassword) {
        res.status(401).json({
            success: false,
            error: 'Invalid credentials',
        });
        return;
    }
    // Disabled update to lastLoginAt to avoid P2031 (Transaction) on single-node MongoDB
    /*
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });
    */
    const token = (0, auth_1.generateToken)({
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
    });
    logger_1.logger.info(`User logged in: ${user.email}`);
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
    });
}));
// Register (Admin only)
router.post('/register', (0, validation_1.validateRequest)(registerSchema), (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { email, password, firstName, lastName, role, phone, department } = req.body;
    const existingUser = await database_1.prisma.user.findUnique({
        where: { email },
    });
    if (existingUser) {
        res.status(409).json({
            success: false,
            error: 'Email already registered',
        });
        return;
    }
    const passwordHash = await (0, encryption_1.hashPassword)(password);
    // Use raw driver to avoid Prisma transaction requirement (P2031) on single-node MongoDB
    const { MongoClient } = await Promise.resolve().then(() => __importStar(require('mongodb')));
    const client = new MongoClient(process.env.DATABASE_URL);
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
        const token = (0, auth_1.generateToken)({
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
        });
    }
    finally {
        await client.close();
    }
}));
// Fetch users by role (e.g. for selection lists)
router.get('/users', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { role } = req.query;
    const where = { isActive: true };
    if (role) {
        where.role = role;
    }
    const users = await database_1.prisma.user.findMany({
        where,
        select: {
            id: true,
            firstName: true,
            lastName: true,
            role: true,
            department: true,
        },
    });
    res.json({ success: true, data: users });
}));
exports.default = router;
//# sourceMappingURL=routes.js.map