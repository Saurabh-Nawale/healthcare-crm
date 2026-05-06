import { NextFunction, Response, RequestHandler } from 'express';
import { AuthenticatedRequest } from '../types';
export declare class AppError extends Error {
    statusCode: number;
    message: string;
    isOperational: boolean;
    constructor(statusCode: number, message: string, isOperational?: boolean);
}
export declare const errorHandler: (err: Error | AppError, req: AuthenticatedRequest, res: Response, _next: unknown) => void;
export declare const notFoundHandler: (req: AuthenticatedRequest, res: Response) => void;
export declare const asyncHandler: <TReq extends AuthenticatedRequest = AuthenticatedRequest>(fn: (req: TReq, res: Response, next: NextFunction) => unknown | Promise<unknown>) => RequestHandler;
//# sourceMappingURL=errorHandler.d.ts.map