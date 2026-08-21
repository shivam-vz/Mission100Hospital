// ═══════════════════════════════════════════════════
// Mission100 — Auth Routes
// ═══════════════════════════════════════════════════

import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as authController from './auth.controller';
import { validate } from '../../middleware/validate';
import { authenticate } from '../../middleware/auth';
import {
  loginSchema,
  registerSchema,
  otpRequestSchema,
  otpVerifySchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  refreshTokenSchema,
  googleLoginSchema,
  appleLoginSchema,
  emailVerifySchema,
  sendEmailVerificationSchema,
  changePasswordSchema,
} from '@mission100/validation';

const router = Router();

const isDev = process.env.NODE_ENV !== 'production';

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: () => isDev, // Disable rate limiting entirely in development
  message: { success: false, error: 'Too many authentication attempts, please try again later.' }
});

const otpLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: () => isDev, // Disable rate limiting entirely in development
  message: { success: false, error: 'Too many OTP requests, please try again later.' }
});

router.post('/register', authLimiter, validate(registerSchema), authController.register);
router.post('/login', authLimiter, validate(loginSchema), authController.login);
router.post('/otp/request', otpLimiter, validate(otpRequestSchema), authController.requestOTP);
router.post('/otp/verify', authLimiter, validate(otpVerifySchema), authController.verifyOTP);
router.post('/google', authLimiter, validate(googleLoginSchema), authController.googleLogin);
router.post('/firebase-phone', authLimiter, authController.firebasePhoneLogin);
router.post('/apple', authLimiter, validate(appleLoginSchema), authController.appleLogin);
router.post('/forgot-password', otpLimiter, validate(forgotPasswordSchema), authController.forgotPassword);
router.post('/reset-password', authLimiter, validate(resetPasswordSchema), authController.resetPassword);
router.post('/refresh-token', authLimiter, validate(refreshTokenSchema), authController.refreshToken);
router.post('/logout', authenticate, authController.logout);
router.get('/me', authenticate, authController.getMe);
// Public: send email verification OTP (for post-registration flow)
router.post('/send-email-otp', otpLimiter, validate(sendEmailVerificationSchema), authController.sendPublicEmailOTP);
router.post('/send-verification', authenticate, authController.sendEmailVerification);
router.delete('/dev-delete-user', authController.devDeleteUser);
router.post('/verify-email', authLimiter, validate(emailVerifySchema), authController.verifyEmail);
router.post('/change-password', authenticate, authLimiter, validate(changePasswordSchema), authController.changePassword);

export default router;
