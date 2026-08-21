// ═══════════════════════════════════════════════════
// Mission100 — Auth Controller
// ═══════════════════════════════════════════════════

import { Request, Response, NextFunction } from 'express';
import * as authService from '../../services/auth.service';
import logger from '../../config/logger';
import { User } from '../../models';

// ─── Register ───
export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password, firstName, lastName, phone, role } = req.body;

    const result = await authService.registerUser({
      email, password, firstName, lastName, phone, role,
    });

    logger.info(`Audit: REGISTER by ${result.user._id}`);

    logger.info(`New user registered: ${email} (${role || 'PATIENT'})`);

    res.status(201).json({
      success: true,
      data: { user: result.user, accessToken: result.accessToken, refreshToken: result.refreshToken },
      message: 'Registration successful.',
    });
  } catch (error) { next(error); }
}

// ─── Login ───
export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body;

    const result = await authService.loginUser({ email, password });

    logger.info(`Audit: LOGIN by ${result.user._id}`);

    logger.info(`User logged in: ${email}`);

    res.json({
      success: true,
      data: { user: result.user, accessToken: result.accessToken, refreshToken: result.refreshToken },
    });
  } catch (error) { next(error); }
}

// ─── Request OTP ───
export async function requestOTP(req: Request, res: Response, next: NextFunction) {
  try {
    const { phone } = req.body;
    const result = await authService.requestOTP(phone);
    res.json({ success: true, message: 'OTP sent successfully.', otp: result.otp });
  } catch (error) { next(error); }
}

// ─── Verify OTP ───
export async function verifyOTP(req: Request, res: Response, next: NextFunction) {
  try {
    const { phone, otp } = req.body;
    const result = await authService.verifyOTP(phone, otp);
    res.json({ success: true, data: { user: result.user, accessToken: result.accessToken, refreshToken: result.refreshToken } });
  } catch (error) { next(error); }
}

// ─── Google Login ───
export async function googleLogin(req: Request, res: Response, next: NextFunction) {
  try {
    const { credential } = req.body;
    const result = await authService.googleLogin({ credential });
    res.json({ success: true, data: { user: result.user, accessToken: result.accessToken, refreshToken: result.refreshToken } });
  } catch (error) { next(error); }
}

// ─── Firebase Phone Login ───
export async function firebasePhoneLogin(req: Request, res: Response, next: NextFunction) {
  try {
    const { token } = req.body;
    if (!token) {
      res.status(400).json({ success: false, error: 'Firebase token is required.' });
      return;
    }
    const result = await authService.firebasePhoneLogin({ token });
    res.json({ success: true, data: { user: result.user, accessToken: result.accessToken, refreshToken: result.refreshToken } });
  } catch (error) { next(error); }
}

// ─── Apple Login ───
export async function appleLogin(req: Request, res: Response, next: NextFunction) {
  try {
    const { appleId, email, firstName, lastName } = req.body;
    const result = await authService.appleLogin({ appleId, email, firstName, lastName });
    res.json({ success: true, data: { user: result.user, accessToken: result.accessToken, refreshToken: result.refreshToken } });
  } catch (error) { next(error); }
}

// ─── Forgot Password ───
export async function forgotPassword(req: Request, res: Response, next: NextFunction) {
  try {
    const { email } = req.body;
    if (!email) {
      res.status(400).json({ success: false, error: 'Email is required.' });
      return;
    }
    await authService.forgotPassword(email);
    res.json({ success: true, message: 'If the email exists, a reset code has been sent.' });
  } catch (error) { next(error); }
}

// ─── Reset Password ───
export async function resetPassword(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) {
      res.status(400).json({ success: false, error: 'Email, otp, and newPassword are required.' });
      return;
    }
    await authService.resetPassword(email, otp, newPassword);
    res.json({ success: true, message: 'Password reset successfully. Please login with your new password.' });
  } catch (error) { next(error); }
}

// ─── Refresh Token ───
export async function refreshToken(req: Request, res: Response, _next: NextFunction) {
  try {
    const result = await authService.refreshAccessToken(req.body.refreshToken);
    res.json({ success: true, data: { accessToken: result.accessToken, refreshToken: result.refreshToken } });
  } catch (error) {
    res.status(401).json({ success: false, error: 'Invalid refresh token.' });
  }
}

// ─── Logout ───
export async function logout(req: Request, res: Response, next: NextFunction) {
  try {
    const { refreshToken: token } = req.body;
    if (token) {
      await authService.deleteRefreshToken(token);
    }
    res.json({ success: true, message: 'Logged out successfully.' });
  } catch (error) { next(error); }
}

// ─── Send Public Email OTP (no auth required) ───
export async function sendPublicEmailOTP(req: Request, res: Response, next: NextFunction) {
  try {
    const { email } = req.body;
    const result = await authService.sendPublicEmailOTP(email);
    // Pass OTP in dev mode so the frontend can display it
    if (typeof result === 'object' && 'otp' in result) {
      res.json({ success: true, message: 'Verification code sent.', otp: result.otp });
    } else {
      res.json({ success: true, message: 'Verification code sent to your email. Check your inbox or spam folder.' });
    }
  } catch (error) { next(error); }
}

// ─── Get Current User ───
export async function getMe(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await authService.getCurrentUser(req.user!.id);
    res.json({
      success: true,
      data: result,
    });
  } catch (error) { next(error); }
}

// ─── Send Email Verification ───
export async function sendEmailVerification(req: Request, res: Response, next: NextFunction) {
  try {
    await authService.sendEmailVerification(req.user!.id);
    res.json({ success: true, message: 'Verification code sent to your email.' });
  } catch (error) { next(error); }
}

// ─── Verify Email ───
export async function verifyEmail(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, otp } = req.body;
    await authService.verifyEmail(email, otp);
    res.json({ success: true, message: 'Email verified successfully.' });
  } catch (error) { next(error); }
}

// ─── Change Password (for authenticated users) ───
export async function changePassword(req: Request, res: Response, next: NextFunction) {
  try {
    const { currentPassword, newPassword } = req.body;
    await authService.changePassword(req.user!.id, currentPassword, newPassword);
    res.json({ success: true, message: 'Password changed successfully.' });
  } catch (error) { next(error); }
}

// ─── Dev Delete User (Dev Only) ───
export async function devDeleteUser(req: Request, res: Response, next: NextFunction) {
  try {
    const { email } = req.body;
    if (!email) {
      res.status(400).json({ success: false, error: 'Email is required' });
      return;
    }
    const result = await User.deleteOne({ email });
    res.json({ success: true, message: `Deleted ${result.deletedCount} user(s) with email ${email}` });
  } catch (error) { next(error); }
}
