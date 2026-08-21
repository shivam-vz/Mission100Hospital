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
import multer from 'multer';
import { MedicalRecord } from '../../models/MedicalRecord';
import { User } from '../../models/User';
import { HealthCheckup } from '../../models/HealthCheckup';
import planRoutes from './plan.routes';
import { PlanController } from './plan.controller';
// ─── Multer: memory storage for PDF uploads ───
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB max
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf' || file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF and image files are allowed.'));
    }
  },
});

const router = Router();

// ─── Admin Middleware ───
router.use(authenticate, requireAdmin);

router.use('/plans', planRoutes);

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

// POST /admin/users/:id/plans
router.post('/users/:id/plans', PlanController.assignPlan);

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

// ──────────────────────────────────────────────────
// Medical Records (Admin → User PDF Upload)
// ──────────────────────────────────────────────────

// GET /admin/medical-records?userId=...
router.get('/medical-records', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId, page = '1', limit = '20' } = req.query;
    const filter: any = {};
    if (userId) filter.userId = userId;
    const skip = (Number(page) - 1) * Number(limit);
    const [records, total] = await Promise.all([
      MedicalRecord.find(filter, { 'files.url': 0 }).sort({ date: -1 }).skip(skip).limit(Number(limit)).lean(),
      MedicalRecord.countDocuments(filter),
    ]);
    res.json({
      success: true,
      data: records,
      pagination: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / Number(limit)) },
    });
  } catch (error) {
    next(error);
  }
});

// POST /admin/users/:id/medical-records  (upload PDF to a specific patient)
router.post('/users/:id/medical-records', upload.single('file'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id: userId } = req.params;
    const { title, type = 'OTHER', date, facility, doctorName, notes } = req.body;

    // Validate user exists
    const user = await User.findById(userId).lean();
    if (!user) {
      res.status(404).json({ success: false, error: 'Patient not found.' });
      return;
    }

    if (!req.file) {
      res.status(400).json({ success: false, error: 'No file uploaded.' });
      return;
    }

    if (!title) {
      res.status(400).json({ success: false, error: 'Title is required.' });
      return;
    }

    // Convert file buffer to base64 data URL (no S3 needed for local dev)
    const mimeType = req.file.mimetype;
    const base64 = req.file.buffer.toString('base64');
    const dataUrl = `data:${mimeType};base64,${base64}`;

    const record = await MedicalRecord.create({
      userId,
      title: title.trim(),
      type,
      date: date ? new Date(date) : new Date(),
      facility: facility?.trim(),
      doctorName: doctorName?.trim(),
      files: [{
        url: dataUrl,
        fileName: req.file.originalname,
        fileType: mimeType === 'application/pdf' ? 'pdf' : 'image',
        fileSize: req.file.size,
      }],
      extractedData: notes ? { summary: notes } : undefined,
    });

    res.status(201).json({
      success: true,
      message: 'Medical record uploaded successfully.',
      data: {
        _id: record._id,
        title: record.get('title'),
        type: record.get('type'),
        date: record.get('date'),
        facility: record.get('facility'),
        doctorName: record.get('doctorName'),
        userId: record.get('userId'),
        files: [{
          fileName: req.file!.originalname,
          fileType: req.file!.mimetype === 'application/pdf' ? 'pdf' : 'image',
          fileSize: req.file!.size,
        }],
        createdAt: record.get('createdAt'),
      },
    });
  } catch (error) {
    next(error);
  }
});

// GET /admin/medical-records/:id/file  (serve the actual file)
router.get('/medical-records/:id/file', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const record = await MedicalRecord.findById(req.params.id).select('files').lean() as any;
    if (!record || !record.files?.length) {
      res.status(404).json({ success: false, error: 'File not found.' });
      return;
    }
    const file = record.files[0];
    if (!file.url || !file.url.startsWith('data:')) {
      res.status(404).json({ success: false, error: 'File data unavailable.' });
      return;
    }
    // Parse data URL: data:<mime>;base64,<data>
    const [header, base64Data] = file.url.split(',');
    const mimeType = header.split(':')[1].split(';')[0];
    const buffer = Buffer.from(base64Data, 'base64');
    res.setHeader('Content-Type', mimeType);
    res.setHeader('Content-Disposition', `inline; filename="${file.fileName || 'record'}"`);
    res.setHeader('Content-Length', buffer.length);
    res.send(buffer);
  } catch (error) {
    next(error);
  }
});

// DELETE /admin/medical-records/:id
router.delete('/medical-records/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const record = await MedicalRecord.findByIdAndDelete(req.params.id);
    if (!record) {
      res.status(404).json({ success: false, error: 'Record not found.' });
      return;
    }
    res.json({ success: true, message: 'Medical record deleted.' });
  } catch (error) {
    next(error);
  }
});

// ──────────────────────────────────────────────────
// Health Checkup Bookings
// ──────────────────────────────────────────────────

// GET /admin/health-checkups
router.get('/health-checkups', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const checkups = await HealthCheckup.find()
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: checkups });
  } catch (error) {
    next(error);
  }
});

// PUT /admin/health-checkups/:id/status
router.put('/health-checkups/:id/status', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status } = req.body;
    if (!['PENDING', 'REVIEWED', 'CANCELLED'].includes(status)) {
      res.status(400).json({ success: false, error: 'Invalid status' });
      return;
    }
    const checkup = await HealthCheckup.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('user', 'name email phone');
    
    if (!checkup) {
      res.status(404).json({ success: false, error: 'Checkup not found' });
      return;
    }
    res.json({ success: true, data: checkup });
  } catch (error) {
    next(error);
  }
});

export default router;
