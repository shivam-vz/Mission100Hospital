// ═══════════════════════════════════════════════════
// Mission100 — Express Application
// ═══════════════════════════════════════════════════

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { env } from './config';
import logger from './config/logger';

// Route imports
import authRoutes from './modules/auth/auth.routes';
import userRoutes from './modules/users/user.routes';
import doctorRoutes from './modules/doctors/doctor.routes';
import appointmentRoutes from './modules/appointments/appointment.routes';
import consultationRoutes from './modules/consultations/consultation.routes';
import prescriptionRoutes from './modules/prescriptions/prescription.routes';
import paymentRoutes from './modules/payments/payment.routes';
import notificationRoutes from './modules/notifications/notification.routes';
import aiRoutes from './modules/ai/ai.routes';
import healthRoutes from './modules/health/health.routes';
import contentRoutes from './modules/content/content.routes';
import adminRoutes from './modules/admin/admin.routes';
import wellnessRoutes from './modules/wellness/wellness.routes';
import zoomRoutes from './modules/zoom/zoom.routes';

// Middleware imports
import { errorHandler, notFoundHandler } from './middleware/error';

const app = express();

// ─── Security Middleware ───
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// ─── Development Check ───
const isDev = process.env.NODE_ENV !== 'production';

// ─── CORS ───
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, curl, etc.)
    if (!origin) return callback(null, true);
    const allowedOrigins = [
      env.webUrl,
      env.doctorUrl,
      env.adminUrl,
      // Render domains
      /^https:\/\/.*\.onrender\.com$/,
      // Flutter web on localhost (any port)
      /^http:\/\/localhost:\d+$/,
      /^http:\/\/127\.0\.0\.1:\d+$/,
      // Android emulator
      'http://10.0.2.2:4000',
    ];
    const isAllowed = allowedOrigins.some(o =>
      typeof o === 'string' ? o === origin : o.test(origin)
    );
    callback(null, isAllowed ? origin : false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
}));

// ─── Rate Limiting ───

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => isDev,
  message: { success: false, error: 'Too many requests, please try again later.' },
});
app.use('/api/', limiter);

// Auth-specific stricter rate limit
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  skip: () => isDev,
  message: { success: false, error: 'Too many auth attempts, please try again later.' },
});

// ─── Body Parsing ───
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// ─── Compression ───
app.use(compression());

// ─── Logging ───
app.use(morgan('combined', {
  stream: { write: (message: string) => logger.info(message.trim()) },
}));

// ─── Health Check ───
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'mission100-api',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// ─── API Routes ───
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/consultations', consultationRoutes);
app.use('/api/prescriptions', prescriptionRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/health', healthRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/wellness', wellnessRoutes);
app.use('/api/zoom', zoomRoutes);

// ─── Error Handling ───
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
