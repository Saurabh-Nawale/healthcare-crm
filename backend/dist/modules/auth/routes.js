"use strict";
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
        password: zod_1.z.string().min(8),
    }),
});
const registerSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: zod_1.z.string().email(),
        password: zod_1.z.string().min(12).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/),
        firstName: zod_1.z.string().min(1),
        lastName: zod_1.z.string().min(1),
        role: zod_1.z.enum(['SUPER_ADMIN', 'ADMIN', 'PROVIDER', 'NURSE', 'FRONT_DESK', 'BILLING', 'CARE_COORDINATOR']),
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
    await database_1.prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
    });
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
    const user = await database_1.prisma.user.create({
        data: {
            email,
            passwordHash,
            firstName,
            lastName,
            role,
            phone,
            department,
        },
        select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
            department: true,
            createdAt: true,
        },
    });
    logger_1.logger.info(`New user registered: ${user.email}`);
    res.status(201).json({
        success: true,
        data: user,
        message: 'User created successfully',
    });
}));
// Get current user
router.get('/me', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const user = await database_1.prisma.user.findUnique({
        where: { id: req.user.id },
        select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
            phone: true,
            department: true,
            lastLoginAt: true,
            createdAt: true,
        },
    });
    res.json({
        success: true,
        data: user,
    });
}));
exports.default = router;
//# sourceMappingURL=routes.js.map