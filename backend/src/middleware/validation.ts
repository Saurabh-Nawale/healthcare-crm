import { NextFunction, Response } from 'express';
import { z } from 'zod';
import { AuthenticatedRequest } from '../types';
import { AppError } from './errorHandler';



export const validateRequest = (schema: any) => {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    // If schema is a ZodObject, we look into its shape
    const shape = (schema as any).shape || schema;
    
    const objectSchema = z.object({
      body: shape.body ?? (schema instanceof z.ZodType ? schema : z.any()),
      query: shape.query ?? z.any(),
      params: shape.params ?? z.any(),
    });

    const result = objectSchema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params,
    });

    if (!result.success) {
      next(new AppError(400, result.error.issues.map((issue) => issue.message).join(', ')));
      return;
    }

    next();
  };
};
