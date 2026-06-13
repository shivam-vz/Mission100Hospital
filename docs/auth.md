# Authentication System Documentation

This document provides a comprehensive overview of the authentication system implemented across the Mission100 platform (Node.js API and React Native Mobile App). The system is designed to be highly secure, following industry best practices for enterprise-grade applications.

## 1. Backend Security & API (apps/api)

The backend handles all core authentication operations using Mongoose, JWTs, and secure password hashing.

### **Features Implemented:**
- **Rate Limiting:** `express-rate-limit` is applied to all `/auth/*` endpoints to prevent brute-force attacks.
  - General Auth Limits: 20 requests per 15 minutes.
  - OTP Limits: 5 requests per hour.
- **Email & Password Login:** Fully implemented with `bcryptjs`.
- **OTP Generation & Verification:** Users can request an OTP via their phone number. The API stores an `OTPCode` securely, expiring in 5-15 minutes.
- **Social Logins:**
  - **Google Sign-In:** Links an existing `googleId` or creates a new `PATIENT` user.
  - **Apple Sign-In:** Mirroring Google login, the `appleId` field has been added to the `User` schema and integrated into `auth.service.ts` and `auth.controller.ts`.
- **Token Management:**
  - Secure generation of short-lived JWT Access Tokens.
  - Long-lived Refresh Tokens stored in the database with rotation (old tokens revoked on refresh) for secure session extension.
- **Forgot & Reset Password:** Generates an OTP for verification, allowing users to securely set a new hashed password.
- **Email Verification:** Authenticated users can request an email verification OTP and verify their email.
- **Change Password:** Authenticated users can change their password (requires current password confirmation).
- **Input Validation:** All auth endpoints are protected with Zod schemas from the shared `@mission100/validation` package.

### **API Routes (12 endpoints)**

| Method | Path | Auth | Rate Limit | Validation |
|--------|------|------|------------|------------|
| POST | `/api/auth/register` | No | 20/15min | `registerSchema` |
| POST | `/api/auth/login` | No | 20/15min | `loginSchema` |
| POST | `/api/auth/otp/request` | No | 5/hour | `otpRequestSchema` |
| POST | `/api/auth/otp/verify` | No | 20/15min | `otpVerifySchema` |
| POST | `/api/auth/google` | No | 20/15min | `googleLoginSchema` |
| POST | `/api/auth/apple` | No | 20/15min | `appleLoginSchema` |
| POST | `/api/auth/forgot-password` | No | 5/hour | `forgotPasswordSchema` |
| POST | `/api/auth/reset-password` | No | 20/15min | `resetPasswordSchema` |
| POST | `/api/auth/refresh-token` | No | 20/15min | `refreshTokenSchema` |
| POST | `/api/auth/logout` | Yes | — | — |
| GET | `/api/auth/me` | Yes | — | — |
| POST | `/api/auth/send-verification` | Yes | — | — |
| POST | `/api/auth/verify-email` | No | 20/15min | `emailVerifySchema` |
| POST | `/api/auth/change-password` | Yes | 20/15min | `changePasswordSchema` |

---

## 2. Mobile App (apps/mobile)

The React Native application handles the authentication state seamlessly using Redux, Expo SecureStore, and Axios Interceptors.

### **Core Logic:**
- **Auto-Login:** When the application boots, `AppNavigator.tsx` retrieves the access token from `expo-secure-store` and invokes the `/auth/me` endpoint. If successful, the user bypasses the Auth screens directly into the `MainApp`.
- **Silent Token Refresh:** An Axios interceptor in `services/api.ts` listens for `401 Unauthorized` responses. It automatically uses the stored Refresh Token to hit `/auth/refresh-token`, extending the user's session without forcing them to log in again.

### **Screens Implemented:**
- **LoginScreen & SignupScreen:**
  - Email/Password form.
  - "Continue with Google" and "Continue with Apple" action buttons.
  - "Login with Phone Number" flow entry point.
- **ForgotPasswordScreen:** Prompts the user for their email to receive a password reset code.
- **ResetPasswordScreen:** Allows the user to enter the OTP code and securely set a new password.
- **OTPVerificationScreen:** A dedicated screen to handle SMS code verification, saving the resulting JWTs securely.

---

## 3. Testing Infrastructure

Both the frontend and backend possess robust testing setups to ensure no authentication vulnerabilities occur during refactoring.

- **Backend Tests (`apps/api/src/tests/auth.test.ts`):** Uses **Jest** and **Supertest** to execute full-flow integration tests for `/auth/register`, `/auth/login`, and `/auth/otp`.
- **Mobile Tests (`apps/mobile/src/tests/Auth.test.tsx`):** Uses **@testing-library/react-native** mocking Axios to verify that UI components render correctly and that credentials transmit securely.

---

## 4. MVP Gap Fixes (Completed — 2026-06-09)

During the MVP audit, 9 critical gaps were identified and fixed across the auth stack. Below is a summary of each fix.

### 4.1 OTPCode Model — Optional `userId` + `purpose` Field
**File:** [`apps/api/src/models/OTPCode.ts`](apps/api/src/models/OTPCode.ts:9)
- **Problem:** `requestOTP()` in [`auth.service.ts`](apps/api/src/services/auth.service.ts:109) created OTP records without a `userId`, but the schema required it — causing a Mongoose validation crash on every OTP request.
- **Fix:** Made `userId` optional (`required: false`) and added a `purpose` enum field (`LOGIN | PASSWORD_RESET | EMAIL_VERIFY`) so different OTP flows can be distinguished by context.

### 4.2 `resetPasswordSchema` Validation Mismatch
**File:** [`packages/validation/src/index.ts`](packages/validation/src/index.ts:67)
- **Problem:** The Zod schema expected `{ token, password }` but the controller in [`auth.controller.ts`](apps/api/src/modules/auth/auth.controller.ts:98) sent `{ email, otp, newPassword }`. Password reset would always fail validation with a 400 error.
- **Fix:** Rewrote [`resetPasswordSchema`](packages/validation/src/index.ts:67) to expect `email`, `otp` (6-digit string), and `newPassword` (min 8 chars, uppercase, lowercase, number) — matching the controller's actual contract.

### 4.3 Refresh Token Database Persistence & Rotation
**Files:** [`apps/api/src/services/auth.service.ts`](apps/api/src/services/auth.service.ts:52-55), [`apps/api/src/models/RefreshToken.ts`](apps/api/src/models/RefreshToken.ts:1-23)
- **Problem:** Refresh tokens were generated via JWT but never persisted to the `RefreshToken` collection. The `refreshAccessToken` function did not check the database, so tokens could not be revoked — a significant security hole for logout and session management.
- **Fix:** Added `storeRefreshToken()` calls in all 5 auth flows: [`registerUser`](apps/api/src/services/auth.service.ts:54), [`loginUser`](apps/api/src/services/auth.service.ts:99), [`verifyOTP`](apps/api/src/services/auth.service.ts:160), [`googleLogin`](apps/api/src/services/auth.service.ts:208), [`appleLogin`](apps/api/src/services/auth.service.ts:255).
- **Token Rotation:** [`refreshAccessToken`](apps/api/src/services/auth.service.ts:265) now queries the DB for the token (`isRevoked: false`), validates the user is active, revokes the old token, and stores a new one — implementing proper rotation so each refresh token is single-use.

### 4.4 Google & Apple Login Validation Schemas
**File:** [`packages/validation/src/index.ts`](packages/validation/src/index.ts:24-37)
- **Problem:** `/auth/google` and `/auth/apple` routes had no Zod input validation middleware, making them vulnerable to malformed or missing payloads.
- **Fix:** Added [`googleLoginSchema`](packages/validation/src/index.ts:24) (googleId, email, firstName, lastName, optional avatarUrl) and [`appleLoginSchema`](packages/validation/src/index.ts:32) (appleId, email, firstName, lastName). Both routes in [`auth.routes.ts`](apps/api/src/modules/auth/auth.routes.ts:46-47) now apply `validate()` middleware.

### 4.5 Email Verification Flow
**Files:** [`apps/api/src/services/auth.service.ts`](apps/api/src/services/auth.service.ts:378-429), [`apps/api/src/modules/auth/auth.controller.ts`](apps/api/src/modules/auth/auth.controller.ts:142-157), [`apps/api/src/modules/auth/auth.routes.ts`](apps/api/src/modules/auth/auth.routes.ts:53-54)
- **Problem:** No endpoint existed for users to verify their email address after registration.
- **Fix:** Added two endpoints:
  - `POST /api/auth/send-verification` (authenticated) — generates a 6-digit OTP for the user's email with `purpose: 'EMAIL_VERIFY'`
  - `POST /api/auth/verify-email` (rate-limited, validated) — validates the OTP and sets `isVerified: true` on the user
- Added [`emailVerifySchema`](packages/validation/src/index.ts:49) for input validation on the verify endpoint.

### 4.6 Change Password (Authenticated)
**Files:** [`apps/api/src/services/auth.service.ts`](apps/api/src/services/auth.service.ts:432-451), [`apps/api/src/modules/auth/auth.controller.ts`](apps/api/src/modules/auth/auth.controller.ts:160-166), [`apps/api/src/modules/auth/auth.routes.ts`](apps/api/src/modules/auth/auth.routes.ts:55)
- **Problem:** No endpoint for authenticated users to change their password; only the unauthenticated forgot/reset flow existed.
- **Fix:** Added `POST /api/auth/change-password` (authenticated, rate-limited) — validates current password via bcrypt compare, hashes and stores new password. Rejects social-login-only accounts (no `passwordHash` stored).
- Added [`changePasswordSchema`](packages/validation/src/index.ts:39) with current + new password validation (new password requires min 8 chars, uppercase, lowercase, number).

### 4.7 `idParamSchema` — MongoDB ObjectId Fix
**File:** [`packages/validation/src/index.ts`](packages/validation/src/index.ts:308-310)
- **Problem:** [`idParamSchema`](packages/validation/src/index.ts:308) used `z.string().uuid()` which rejects MongoDB's 24-character hex ObjectIds. Any route using this schema (user profile, doctor, appointment, prescription, wellness routes) would fail validation on valid MongoDB IDs.
- **Fix:** Changed to `z.string().regex(/^[a-f\d]{24}$/i)` — accepts standard MongoDB ObjectId format.

### 4.8 Rate Limiting on Refresh Token Route
**File:** [`apps/api/src/modules/auth/auth.routes.ts`](apps/api/src/modules/auth/auth.routes.ts:50)
- **Problem:** `/auth/refresh-token` had no rate limiting, allowing brute-force attempts against refresh tokens to guess valid tokens.
- **Fix:** Added `authLimiter` (20 requests per 15 minutes) + `validate(refreshTokenSchema)` to the refresh-token route.

### 4.9 Auth Middleware Consistency
**File:** [`apps/api/src/modules/auth/auth.routes.ts`](apps/api/src/modules/auth/auth.routes.ts:42-55)
- **Problem:** Routes were inconsistently protected — some missing Zod validation, some missing rate limiting.
- **Fix:** Every route now follows a consistent middleware pattern:
  - Public routes: `authLimiter`/`otpLimiter` + `validate(schema)`
  - Authenticated routes: `authenticate` (+ `authLimiter` where applicable)
  - New routes follow the same conventions

### Files Changed Summary

| # | File | Change |
|---|------|--------|
| 1 | [`OTPCode.ts`](apps/api/src/models/OTPCode.ts:9-14) | `userId` made optional, added `purpose` field |
| 2 | [`validation/src/index.ts`](packages/validation/src/index.ts:24-76) | Fixed `resetPasswordSchema` & `idParamSchema`; added `googleLoginSchema`, `appleLoginSchema`, `emailVerifySchema`, `changePasswordSchema` |
| 3 | [`auth.service.ts`](apps/api/src/services/auth.service.ts:52-451) | DB persistence for refresh tokens in 5 flows; rotation logic; `verifyEmail`, `sendEmailVerification`, `changePassword` functions |
| 4 | [`auth.controller.ts`](apps/api/src/modules/auth/auth.controller.ts:142-166) | 3 new handlers: `sendEmailVerification`, `verifyEmail`, `changePassword` |
| 5 | [`auth.routes.ts`](apps/api/src/modules/auth/auth.routes.ts:46-55) | Validation on Google/Apple routes; rate limit + validation on refresh-token; 3 new routes |

**TypeScript Compilation:** Zero errors across all modified auth files (verified with `tsc --noEmit`).

---

## 5. Pending Tasks / Next Steps for Production

> **Social Login Integration:** For Apple and Google Sign-In to function completely, you will need to provision OAuth client IDs in Google Cloud Console and the Apple Developer Portal and update the mobile configuration.
> 
> **OTP Delivery:** Currently, the backend generates OTPs but they are logged to the console for development. You will need to integrate an SMS provider (like Twilio, AWS SNS, or Firebase) to send real SMS messages in production.
