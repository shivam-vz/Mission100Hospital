// ═══════════════════════════════════════════════════
// Mission100 — Environment Configuration
// ═══════════════════════════════════════════════════

import dotenv from 'dotenv';
import { resolve } from 'path';

// Load .env from current working directory (works in bundled deployments)
dotenv.config();
// Load .env next to the running script (works in bundled deployments)
dotenv.config({ path: resolve(__dirname, '.env') });
// Load the monorepo root .env first (lower priority, dev only)
dotenv.config({ path: resolve(__dirname, '../../../../.env') });
// Load api-specific .env with override:true so it always wins (dev only)
dotenv.config({ path: resolve(__dirname, '../../.env'), override: true });

// ─── Environment Variables ───
export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '4000', 10),
  apiUrl: process.env.API_URL || 'http://localhost:4000',
  webUrl: process.env.WEB_URL || 'http://localhost:5173',
  doctorUrl: process.env.DOCTOR_URL || 'http://localhost:5174',
  adminUrl: process.env.ADMIN_URL || 'http://localhost:5175',

  // MongoDB
  mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/mission100',

  // JWT
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || 'dev-access-secret-change-me',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret-change-me',
  jwtAccessExpiry: process.env.JWT_ACCESS_EXPIRY || '15m',
  jwtRefreshExpiry: process.env.JWT_REFRESH_EXPIRY || '7d',

  // Google OAuth
  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || '',

  // Razorpay
  razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || '',
  razorpayWebhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || '',

  // Firebase
  firebaseProjectId: process.env.FIREBASE_PROJECT_ID || '',
  firebasePrivateKey: process.env.FIREBASE_PRIVATE_KEY || '',
  firebaseClientEmail: process.env.FIREBASE_CLIENT_EMAIL || '',

  // OpenAI
  openaiApiKey: process.env.OPENAI_API_KEY || '',
  openaiModel: process.env.OPENAI_MODEL || 'gpt-4o',

  // Gemini AI
  geminiApiKey: process.env.GEMINI_API_KEY || '',

  // Daily.co
  dailyApiKey: process.env.DAILY_API_KEY || '',
  dailyApiUrl: process.env.DAILY_API_URL || 'https://api.daily.co/v1',

  // Zoom Meeting SDK
  zoomClientId: process.env.ZOOM_CLIENT_ID || '',
  zoomClientSecret: process.env.ZOOM_CLIENT_SECRET || '',
  zoomAccountId: process.env.ZOOM_ACCOUNT_ID || '',
  zoomSdkKey: process.env.ZOOM_SDK_KEY || '',
  zoomSdkSecret: process.env.ZOOM_SDK_SECRET || '',
  zoomWebDomain: process.env.ZOOM_WEB_DOMAIN || 'zoom.us',

  // AWS S3
  awsAccessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
  awsSecretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
  awsRegion: process.env.AWS_REGION || 'ap-south-1',
  awsS3Bucket: process.env.AWS_S3_BUCKET || 'mission100-uploads',

  // Twilio
  twilioAccountSid: process.env.TWILIO_ACCOUNT_SID || '',
  twilioAuthToken: process.env.TWILIO_AUTH_TOKEN || '',
  twilioPhoneNumber: process.env.TWILIO_PHONE_NUMBER || '',

  // Email
  smtpHost: process.env.SMTP_HOST || 'smtp.gmail.com',
  smtpPort: parseInt(process.env.SMTP_PORT || '587', 10),
  smtpUser: process.env.SMTP_USER || '',
  smtpPass: process.env.SMTP_PASS || '',
  emailFrom: process.env.EMAIL_FROM || 'Mission100 <noreply@mission100.health>',

  // Encryption
  encryptionKey: process.env.ENCRYPTION_KEY || 'dev-encryption-key-32-bytes-long!',
} as const;
