import { Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import { prisma } from '../config/database';
import { AuthenticatedRequest, AuditLogEntry } from '../types';

export const auditLog = (action: string, resource: string) => {
  return async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    const originalSend = res.send.bind(res);
    let responseBody: unknown;

    res.send = (body: unknown) => {
      responseBody = body;
      return originalSend(body);
    };

    res.on('finish', async () => {
      try {
        const entry: AuditLogEntry = {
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

        await prisma.auditLog.create({
          data: {
            ...entry,
            details: entry.details as Prisma.InputJsonValue,
          },
        });
      } catch (error) {
        console.error('Audit log error:', error);
      }
    });

    next();
  };
};

const SENSITIVE_FIELDS = ['password', 'passwordHash', 'ssn', 'token', 'creditCard'];

const sanitizeBody = (body: Record<string, unknown>): Record<string, unknown> => {
  if (!body || typeof body !== 'object') return body;
  
  const sanitized = { ...body };
  for (const field of SENSITIVE_FIELDS) {
    if (field in sanitized) {
      sanitized[field] = '[REDACTED]';
    }
  }
  return sanitized;
};

export const getAuditLogs = async (
  filters: {
    userId?: string;
    patientId?: string;
    action?: string;
    resource?: string;
    dateFrom?: Date;
    dateTo?: Date;
  },
  pagination: { page: number; limit: number }
) => {
  const { page, limit } = pagination;
  const skip = (page - 1) * limit;

  const where: Record<string, unknown> = {};
  if (filters.userId) where.userId = filters.userId;
  if (filters.patientId) where.patientId = filters.patientId;
  if (filters.action) where.action = filters.action;
  if (filters.resource) where.resource = filters.resource;
  if (filters.dateFrom || filters.dateTo) {
    where.timestamp = {};
    if (filters.dateFrom) (where.timestamp as Record<string, Date>).gte = filters.dateFrom;
    if (filters.dateTo) (where.timestamp as Record<string, Date>).lte = filters.dateTo;
  }

  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      skip,
      take: limit,
      orderBy: { timestamp: 'desc' },
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true } },
        patient: { select: { id: true, firstName: true, lastName: true, mrn: true } },
      },
    }),
    prisma.auditLog.count({ where }),
  ]);

  return { logs, total, page, totalPages: Math.ceil(total / limit) };
};
