"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAuditLogs = exports.auditLog = void 0;
const database_1 = require("../config/database");
const auditLog = (action, resource) => {
    return async (req, res, next) => {
        const originalSend = res.send.bind(res);
        let responseBody;
        res.send = (body) => {
            responseBody = body;
            return originalSend(body);
        };
        res.on('finish', async () => {
            try {
                const entry = {
                    userId: req.user?.id,
                    patientId: req.params.patientId || req.body.patientId,
                    action,
                    resource,
                    resourceId: req.params.id || req.params.patientId,
                    details: {
                        method: req.method,
                        path: req.path,
                        query: req.query,
                        body: sanitizeBody(req.body),
                        statusCode: res.statusCode,
                        response: res.statusCode >= 400 ? responseBody : undefined,
                    },
                    ipAddress: req.ip || req.socket.remoteAddress,
                    userAgent: req.headers['user-agent'],
                    success: res.statusCode < 400,
                };
                await database_1.prisma.auditLog.create({
                    data: {
                        ...entry,
                        details: entry.details,
                    },
                });
            }
            catch (error) {
                console.error('Audit log error:', error);
            }
        });
        next();
    };
};
exports.auditLog = auditLog;
const SENSITIVE_FIELDS = ['password', 'passwordHash', 'ssn', 'token', 'creditCard'];
const sanitizeBody = (body) => {
    if (!body || typeof body !== 'object')
        return body;
    const sanitized = { ...body };
    for (const field of SENSITIVE_FIELDS) {
        if (field in sanitized) {
            sanitized[field] = '[REDACTED]';
        }
    }
    return sanitized;
};
const getAuditLogs = async (filters, pagination) => {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;
    const where = {};
    if (filters.userId)
        where.userId = filters.userId;
    if (filters.patientId)
        where.patientId = filters.patientId;
    if (filters.action)
        where.action = filters.action;
    if (filters.resource)
        where.resource = filters.resource;
    if (filters.dateFrom || filters.dateTo) {
        where.timestamp = {};
        if (filters.dateFrom)
            where.timestamp.gte = filters.dateFrom;
        if (filters.dateTo)
            where.timestamp.lte = filters.dateTo;
    }
    const [logs, total] = await Promise.all([
        database_1.prisma.auditLog.findMany({
            where,
            skip,
            take: limit,
            orderBy: { timestamp: 'desc' },
            include: {
                user: { select: { id: true, firstName: true, lastName: true, email: true } },
                patient: { select: { id: true, firstName: true, lastName: true, mrn: true } },
            },
        }),
        database_1.prisma.auditLog.count({ where }),
    ]);
    return { logs, total, page, totalPages: Math.ceil(total / limit) };
};
exports.getAuditLogs = getAuditLogs;
//# sourceMappingURL=audit.js.map