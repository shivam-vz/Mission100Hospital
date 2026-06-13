// ═══════════════════════════════════════════════════
// Mission100 — Audit Logging Middleware
// ═══════════════════════════════════════════════════

import { Request, Response, NextFunction } from 'express';
import { AuditLog } from '../models';
import logger from '../config/logger';

// Log significant actions for HIPAA-style audit trail
export async function auditLog(
  userId: string | undefined,
  action: string,
  resource: string,
  resourceId?: string,
  details?: Record<string, unknown>,
  req?: Request
): Promise<void> {
  try {
    await AuditLog.create({
      userId,
      action,
      resource,
      resourceId,
      details: details ? details : undefined,
      ipAddress: req?.ip || req?.socket?.remoteAddress || 'unknown',
      userAgent: req?.headers['user-agent'] || 'unknown',
    });
  } catch (error) {
    logger.error('Failed to create audit log:', error);
  }
}

// Middleware version for route-level auditing
export function auditMiddleware(action: string, resource: string) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    // Log after request is processed
    const originalJson = _res.json.bind(_res);
    _res.json = function (body: unknown) {
      auditLog(
        req.user?.id,
        action,
        resource,
        (typeof req.params.id === 'string' ? req.params.id : undefined),
        { method: req.method, path: req.path, statusCode: _res.statusCode },
        req
      );
      return originalJson(body);
    };
    next();
  };
}
