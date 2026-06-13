// ═══════════════════════════════════════════════════
// Mission100 — RBAC Authorization Middleware
// ═══════════════════════════════════════════════════

import { Request, Response, NextFunction } from 'express';
import { UserRole, Permission, ROLE_PERMISSIONS } from '@mission100/types';

// ─── Require Specific Roles ───
export function requireRole(...roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Authentication required.',
      });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: 'Insufficient permissions. Required role: ' + roles.join(' or '),
      });
      return;
    }

    next();
  };
}

// ─── Require Specific Permissions ───
export function requirePermission(...permissions: Permission[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Authentication required.',
      });
      return;
    }

    const userPermissions = ROLE_PERMISSIONS[req.user.role] || [];
    const hasPermission = permissions.every(p => userPermissions.includes(p));

    if (!hasPermission) {
      res.status(403).json({
        success: false,
        error: 'Insufficient permissions.',
      });
      return;
    }

    next();
  };
}

// ─── Require Own Resource or Admin ───
export function requireOwnerOrRole(...roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Authentication required.',
      });
      return;
    }

    const resourceUserId = req.params.userId || req.params.id;

    // Allow if user owns the resource
    if (req.user.id === resourceUserId) {
      next();
      return;
    }

    // Allow if user has required role
    if (roles.includes(req.user.role)) {
      next();
      return;
    }

    res.status(403).json({
      success: false,
      error: 'Access denied. You can only access your own resources.',
    });
  };
}

// ─── Convenience: Admin or Super Admin ───
export const requireAdmin = requireRole(UserRole.ADMIN, UserRole.SUPER_ADMIN);
export const requireSuperAdmin = requireRole(UserRole.SUPER_ADMIN);
export const requireDoctor = requireRole(UserRole.DOCTOR, UserRole.ADMIN, UserRole.SUPER_ADMIN);
export const requireStaff = requireRole(
  UserRole.STAFF_OPERATOR, UserRole.ADMIN, UserRole.SUPER_ADMIN
);
