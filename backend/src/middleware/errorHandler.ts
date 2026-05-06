import { NextFunction, Response, RequestHandler } from 'express';
import { logger } from '../config/logger';
import { AuthenticatedRequest, ApiResponse } from '../types';

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public isOperational = true
  ) {
    super(message);
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export const errorHandler = (
  err: Error | AppError,
  req: AuthenticatedRequest,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: unknown
): void => {
  if (err instanceof AppError) {
    logger.warn(`Operational error: ${err.message}`, {
      statusCode: err.statusCode,
      path: req.path,
      method: req.method,
    });
    
    res.status(err.statusCode).json({
      success: false,
      error: err.message,
    } as ApiResponse);
    return;
  }

  logger.error(`Unexpected error: ${err.message}`, {
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  res.status(500).json({
    success: false,
    error: process.env.NODE_ENV === 'production' 
      ? 'Internal server error' 
      : err.message,
  } as ApiResponse);
};

export const notFoundHandler = (
  req: AuthenticatedRequest,
  res: Response
): void => {
  res.status(404).json({
    success: false,
    error: `Route ${req.method} ${req.path} not found`,
  } as ApiResponse);
};

export const asyncHandler = <
  TReq extends AuthenticatedRequest = AuthenticatedRequest
>(
  fn: (req: TReq, res: Response, next: NextFunction) => unknown | Promise<unknown>
): RequestHandler => {
  return (req, res, next) => {
    Promise.resolve(fn(req as TReq, res, next)).catch((error) => next(error as Error));
  };
};
