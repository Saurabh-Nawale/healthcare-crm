import { NextFunction, Response } from 'express';
import { ZodTypeAny } from 'zod';
import { AuthenticatedRequest } from '../types';
type ValidationSchema = ZodTypeAny | {
    body?: ZodTypeAny;
    query?: ZodTypeAny;
    params?: ZodTypeAny;
};
export declare const validateRequest: (schema: ValidationSchema) => (req: AuthenticatedRequest, _res: Response, next: NextFunction) => void;
export {};
//# sourceMappingURL=validation.d.ts.map