// ═══════════════════════════════════════════════════
// Mission100 — Error Handling Middleware
// ═══════════════════════════════════════════════════

import { Request, Response, NextFunction } from 'express';
import logger from '../config/logger';
import { AppError } from '@mission100/utils';

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    error: `Route ${req.method} ${req.path} not found`,
  });
}

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Log the error
  logger.error(`${req.method} ${req.path} - ${err.message}`, {
    error: err.stack,
    userId: req.user?.id,
    ip: req.ip,
  });

  // Handle known errors
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      error: err.message,
      code: err.code,
    });
    return;
  }

  // Handle Mongoose/MongoDB errors
  if (err.name === 'MongoServerError') {
    const mongoError = err as unknown as { code?: number; keyPattern?: Record<string, unknown> };
    if (mongoError.code === 11000) {
      const fields = mongoError.keyPattern
        ? Object.keys(mongoError.keyPattern).join(', ')
        : 'field';
      res.status(409).json({
        success: false,
        error: `A record with this ${fields} already exists.`,
      });
      return;
    }
  }

  if (err.name === 'ValidationError') {
    res.status(400).json({
      success: false,
      error: err.message,
    });
    return;
  }

  if (err.name === 'CastError') {
    res.status(400).json({
      success: false,
      error: 'Invalid ID format.',
    });
    return;
  }

  // Generic error
  res.status(500).json({
    success: false,
    error: process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message,
  });
}
