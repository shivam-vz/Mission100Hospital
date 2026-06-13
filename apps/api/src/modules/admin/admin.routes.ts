// ═══════════════════════════════════════════════════
// Mission100 — Admin Routes
// Dashboard, Users, Doctors, Appointments, Payments,
// AI Logs, Audit Trail, Reports
// ═══════════════════════════════════════════════════

import { Router, Request, Response, NextFunction } from 'express';
import { authenticate } from '../../middleware/auth';
import { requireAdmin } from '../../middleware/rbac';
import { validate } from '../../middleware/validate';
import { paginationSchema } from '@mission100/validation';
import * as adminService from '../../services/admin.service';
import { getRevenueByMonth } from '../../services/payment.service';

const router = Router();

// ─── Admin Middleware ───
router.use(authenticate, requireAdmin);

// ──────────────────────────────────────────────────
// Dashboard
// ──────────────────────────────────────────────────

// GET /admin/dashboard  (primary — aliased below)
router.get('/dashboard', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await adminService.getDashboard();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// GET /admin/kpis  (backward-compat alias)
router.get('/kpis', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await adminService.getDashboard();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// ──────────────────────────────────────────────────
// Users
// ──────────────────────────────────────────────────

// GET /admin/users
router.get('/users', validate(paginationSchema, 'query'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { role, search, isActive, page = '1', limit = '20' } = req.query;
    const result = await adminService.listUsers({
      role: role as string | undefined,
      search: search as string | undefined,
      isActive: isActive !== undefined ? isActive === 'true' : undefined,
      page: Number(page),
      limit: Number(limit),
    });
    res.json({ success: true, data: result.users, pagination: result.meta });
  } catch (error) {
    next(error);
  }
});

// PUT /admin/users/:id
router.put('/users/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { role, isActive, isVerified } = req.body;
    const user = await adminService.updateUser(req.params.id as string, { role, isActive, isVerified });
    if (!user) {
      res.status(404).json({ success: false, error: 'User not found.' });
      return;
    }
    res.json({ success: true, data: user, message: 'User updated.' });
  } catch (error) {
    next(error);
  }
});

// PATCH /admin/users/:id/status  (backward-compat)
router.patch('/users/:id/status', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { isActive } = req.body;
    if (typeof isActive !== 'boolean') {
      res.status(400).json({ success: false, error: 'isActive must be a boolean.' });
      return;
    }
    const user = await adminService.updateUser(req.params.id as string, { isActive });
    if (!user) {
      res.status(404).json({ success: false, error: 'User not found.' });
      return;
    }
    res.json({ success: true, data: user, message: `User ${isActive ? 'activated' : 'deactivated'}.` });
  } catch (error) {
    next(error);
  }
});

// ──────────────────────────────────────────────────
// Doctors
// ──────────────────────────────────────────────────

// GET /admin/doctors
router.get('/doctors', validate(paginationSchema, 'query'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { verified, search, page = '1', limit = '20' } = req.query;
    const result = await adminService.listDoctors({
      verified: verified !== undefined ? verified === 'true' : undefined,
      search: search as string | undefined,
      page: Number(page),
      limit: Number(limit),
    });
    res.json({ success: true, data: result.doctors, pagination: result.meta });
  } catch (error) {
    next(error);
  }
});

// PUT /admin/doctors/:id/verify
router.put('/doctors/:id/verify', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const doctor = await adminService.verifyDoctor(req.params.id as string);
    if (!doctor) {
      res.status(404).json({ success: false, error: 'Doctor not found.' });
      return;
    }
    res.json({ success: true, data: doctor, message: 'Doctor verified successfully.' });
  } catch (error) {
    next(error);
  }
});

// ──────────────────────────────────────────────────
// Appointments
// ──────────────────────────────────────────────────

// GET /admin/appointments
router.get('/appointments', validate(paginationSchema, 'query'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status, date, page = '1', limit = '20' } = req.query;
    const result = await adminService.listAppointments({
      status: status as string | undefined,
      date: date as string | undefined,
      page: Number(page),
      limit: Number(limit),
    });
    res.json({ success: true, data: result.appointments, pagination: result.meta });
  } catch (error) {
    next(error);
  }
});

// ──────────────────────────────────────────────────
// Payments
// ──────────────────────────────────────────────────

// GET /admin/payments
router.get('/payments', validate(paginationSchema, 'query'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status, page = '1', limit = '20' } = req.query;
    const result = await adminService.listPayments({
      status: status as string | undefined,
      page: Number(page),
      limit: Number(limit),
    });
    res.json({ success: true, data: result.payments, totalRevenue: result.totalRevenue, pagination: result.meta });
  } catch (error) {
    next(error);
  }
});

// ──────────────────────────────────────────────────
// Reports
// ──────────────────────────────────────────────────

// GET /admin/reports/revenue?months=6
router.get('/reports/revenue', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const months = Number(req.query.months) || 6;
    const since = new Date();
    since.setMonth(since.getMonth() - months);
    const data = await getRevenueByMonth(since);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// GET /admin/reports/doctors
router.get('/reports/doctors', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await adminService.getDoctorReport();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// ──────────────────────────────────────────────────
// AI Logs
// ──────────────────────────────────────────────────

// GET /admin/ai-logs
router.get('/ai-logs', validate(paginationSchema, 'query'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { type, page = '1', limit = '20' } = req.query;
    const result = await adminService.listAIConversations({
      type: type as string | undefined,
      page: Number(page),
      limit: Number(limit),
    });
    res.json({ success: true, data: result.conversations, pagination: result.meta });
  } catch (error) {
    next(error);
  }
});

// ──────────────────────────────────────────────────
// Audit Logs
// ──────────────────────────────────────────────────

// GET /admin/audit-logs
router.get('/audit-logs', validate(paginationSchema, 'query'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { resource, action, page = '1', limit = '50' } = req.query;
    const result = await adminService.listAuditLogs({
      resource: resource as string | undefined,
      action: action as string | undefined,
      page: Number(page),
      limit: Number(limit),
    });
    res.json({ success: true, data: result.logs, pagination: result.meta });
  } catch (error) {
    next(error);
  }
});

// GET /admin/logs  (backward-compat alias)
router.get('/logs', validate(paginationSchema, 'query'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { action, resource, page = '1', limit = '50' } = req.query;
    const result = await adminService.listAuditLogs({
      resource: resource as string | undefined,
      action: action as string | undefined,
      page: Number(page),
      limit: Number(limit),
    });
    res.json({ success: true, data: result.logs, pagination: result.meta });
  } catch (error) {
    next(error);
  }
});

export default router;
