import { NextFunction, Response } from 'express';
import { AuthenticatedRequest } from '../types';
import { UserRole } from '@prisma/client';
export interface JwtPayload {
    id: string;
    email: string;
    role: UserRole;
    firstName: string;
    lastName: string;
}
export declare const generateToken: (payload: JwtPayload) => string;
export declare const authenticate: (req: AuthenticatedRequest, _res: Response, next: NextFunction) => void;
export declare const authorize: (...allowedRoles: UserRole[]) => (req: AuthenticatedRequest, _res: Response, next: NextFunction) => void;
//# sourceMappingURL=auth.d.ts.map