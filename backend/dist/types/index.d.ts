import { Request } from 'express';
import { UserRole, CommunicationChannel, AppointmentStatus, AppointmentType, TaskStatus, TaskPriority, ReferralStatus, ConsentType } from '@prisma/client';
export type { UserRole, CommunicationChannel, AppointmentStatus, AppointmentType, TaskStatus, TaskPriority, ReferralStatus, ConsentType };
export interface AuthenticatedRequest extends Request {
    user?: {
        id: string;
        email: string;
        role: UserRole;
        firstName: string;
        lastName: string;
    };
}
export interface ApiResponse<T = unknown> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
    meta?: {
        page?: number;
        limit?: number;
        total?: number;
        totalPages?: number;
    };
}
export interface PaginationParams {
    page: number;
    limit: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}
export interface PatientFilters {
    search?: string;
    riskLevel?: string;
    careProgram?: string;
    engagementStatus?: string;
    tags?: string[];
    providerId?: string;
    dateRange?: {
        from: Date;
        to: Date;
    };
}
export interface AppointmentFilters {
    patientId?: string;
    providerId?: string;
    status?: AppointmentStatus;
    type?: AppointmentType;
    dateFrom?: Date;
    dateTo?: Date;
    location?: string;
}
export interface CommunicationFilters {
    patientId?: string;
    channel?: CommunicationChannel;
    direction?: string;
    isAutomated?: boolean;
    dateFrom?: Date;
    dateTo?: Date;
}
export interface TaskFilters {
    assigneeId?: string;
    patientId?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    category?: string;
    dueDateFrom?: Date;
    dueDateTo?: Date;
    escalated?: boolean;
}
export interface AnalyticsQuery {
    dateFrom: Date;
    dateTo: Date;
    groupBy?: 'day' | 'week' | 'month';
    filters?: Record<string, unknown>;
}
export interface NoShowPredictionInput {
    patientAge: number;
    previousNoShows: number;
    totalAppointments: number;
    daysSinceLastAppointment: number;
    appointmentType: AppointmentType;
    leadTimeDays: number;
    hasInsurance: boolean;
}
export interface ConsentCheckResult {
    valid: boolean;
    consent?: {
        granted: boolean;
        expiresAt?: Date;
        revokedAt?: Date;
    };
    error?: string;
}
export interface AuditLogEntry {
    userId?: string;
    patientId?: string;
    action: string;
    resource: string;
    resourceId?: string;
    details?: Record<string, unknown>;
    ipAddress?: string;
    userAgent?: string;
    success: boolean;
}
//# sourceMappingURL=index.d.ts.map