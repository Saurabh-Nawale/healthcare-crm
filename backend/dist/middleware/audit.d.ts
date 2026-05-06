import { Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import { AuthenticatedRequest } from '../types';
export declare const auditLog: (action: string, resource: string) => (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
export declare const getAuditLogs: (filters: {
    userId?: string;
    patientId?: string;
    action?: string;
    resource?: string;
    dateFrom?: Date;
    dateTo?: Date;
}, pagination: {
    page: number;
    limit: number;
}) => Promise<{
    logs: ({
        user: {
            email: string;
            firstName: string;
            lastName: string;
            id: string;
        } | null;
        patient: {
            firstName: string;
            lastName: string;
            id: string;
            mrn: string;
        } | null;
    } & {
        timestamp: Date;
        id: string;
        userId: string | null;
        patientId: string | null;
        action: string;
        resource: string;
        resourceId: string | null;
        details: Prisma.JsonValue | null;
        ipAddress: string | null;
        userAgent: string | null;
        success: boolean;
    })[];
    total: number;
    page: number;
    totalPages: number;
}>;
//# sourceMappingURL=audit.d.ts.map