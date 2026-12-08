// ═══════════════════════════════════════════════════
// Mission100 — Shared Zod Validation Schemas
// ═══════════════════════════════════════════════════

import { z } from 'zod';

const phoneRegex = /^\+?[1-9]\d{9,14}$/;

// Helper to strip all whitespace from a phone number string
const sanitizePhone = (val: unknown) =>
  typeof val === 'string' ? val.replace(/\s+/g, '') : val;

// ─── Auth Schemas ───
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters'),
  firstName: z.string().min(2, 'First name required').max(50),
  lastName: z.string().min(1, 'Last name required').max(50),
  phone: z.preprocess(
    sanitizePhone,
    z.union([z.string().regex(phoneRegex, 'Invalid phone number'), z.literal('')]).optional()
  ),
  role: z.enum(['PATIENT', 'DOCTOR']).default('PATIENT'),
});

export const googleLoginSchema = z.object({
  credential: z.string().min(1, 'Google credential is required'),
});

export const appleLoginSchema = z.object({
  appleId: z.string().min(1, 'Apple ID is required'),
  email: z.string().email('Invalid email address'),
  firstName: z.string().min(1).max(50),
  lastName: z.string().min(1).max(50),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain uppercase letter')
    .regex(/[a-z]/, 'Must contain lowercase letter')
    .regex(/[0-9]/, 'Must contain a number'),
});

export const sendEmailVerificationSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export const emailVerifySchema = z.object({
  email: z.string().email('Invalid email address'),
  otp: z.string().length(6, 'OTP must be 6 digits'),
});

export const otpRequestSchema = z.object({
  phone: z.preprocess(
    sanitizePhone,
    z.string().regex(phoneRegex, 'Invalid phone number')
  ),
});

export const otpVerifySchema = z.object({
  phone: z.preprocess(
    sanitizePhone,
    z.string().regex(phoneRegex, 'Invalid phone number')
  ),
  otp: z.string().length(6, 'OTP must be 6 digits'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export const resetPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
  otp: z.string().length(6, 'OTP must be 6 digits'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain uppercase letter')
    .regex(/[a-z]/, 'Must contain lowercase letter')
    .regex(/[0-9]/, 'Must contain a number'),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

// ─── Profile Schemas ───
export const updateProfileSchema = z.object({
  firstName: z.string().min(2).max(50).optional(),
  lastName: z.string().min(2).max(50).optional(),
  dateOfBirth: z.string().datetime().optional(),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY']).optional(),
  bloodGroup: z
    .enum([
      'A_POSITIVE', 'A_NEGATIVE', 'B_POSITIVE', 'B_NEGATIVE',
      'AB_POSITIVE', 'AB_NEGATIVE', 'O_POSITIVE', 'O_NEGATIVE',
    ])
    .optional(),
  height: z.number().positive().max(300).optional(),
  weight: z.number().positive().max(500).optional(),
  address: z.string().max(200).optional(),
  city: z.string().max(50).optional(),
  state: z.string().max(50).optional(),
  pincode: z.string().regex(/^\d{6}$/, 'Invalid pincode').optional(),
  emergencyContact: z.string().max(100).optional(),
  emergencyPhone: z.preprocess(
    sanitizePhone,
    z.string().regex(phoneRegex, 'Invalid phone number').optional()
  ),
});

export const medicalHistorySchema = z.object({
  condition: z.string().min(2).max(200),
  diagnosedDate: z.string().optional(),
  status: z.enum(['ACTIVE', 'RESOLVED', 'CHRONIC', 'MANAGED']),
  notes: z.string().max(500).optional(),
});

export const allergySchema = z.object({
  allergen: z.string().min(2).max(100),
  severity: z.enum(['MILD', 'MODERATE', 'SEVERE', 'LIFE_THREATENING']),
  reaction: z.string().max(200).optional(),
});

export const medicationSchema = z.object({
  name: z.string().min(2).max(100),
  dosage: z.string().min(1).max(50),
  frequency: z.string().min(1).max(50),
  startDate: z.string(),
  endDate: z.string().optional(),
  prescribedBy: z.string().optional(),
  isActive: z.boolean().default(true),
});

// ─── Doctor Schemas ───
export const doctorProfileSchema = z.object({
  registrationNumber: z.string().min(3).max(50),
  specialization: z.string().min(2).max(100),
  department: z.string().min(2).max(100),
  experience: z.number().int().min(0).max(60),
  qualification: z.string().min(2).max(200),
  bio: z.string().max(1000).optional(),
  consultationFee: z.number().positive(),
  onlineConsultationFee: z.number().positive(),
  isAvailableOnline: z.boolean().default(true),
  isAvailableOffline: z.boolean().default(true),
  languages: z.array(z.string()).min(1),
});

export const doctorScheduleSchema = z.object({
  dayOfWeek: z.enum([
    'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY',
    'FRIDAY', 'SATURDAY', 'SUNDAY',
  ]),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, 'Use HH:MM format'),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, 'Use HH:MM format'),
  slotDuration: z.number().int().min(10).max(120).default(30),
  isActive: z.boolean().default(true),
  consultationType: z.enum(['ONLINE', 'OFFLINE', 'BOTH']).default('BOTH'),
});

export const doctorSearchSchema = z.object({
  search: z.string().optional(),
  specialization: z.string().optional(),
  department: z.string().optional(),
  minExperience: z.coerce.number().int().min(0).optional(),
  maxFee: z.coerce.number().positive().optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  isAvailableOnline: z.coerce.boolean().optional(),
  consultationType: z.enum(['ONLINE', 'OFFLINE', 'BOTH']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  sortBy: z.enum(['rating', 'experience', 'fee', 'name']).default('rating'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

// ─── Appointment Schemas ───
export const bookAppointmentSchema = z.object({
  doctorId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid ID format'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format'),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, 'Use HH:MM format'),
  type: z.enum(['ONLINE', 'OFFLINE']),
  reason: z.string().max(500).optional(),
  notes: z.string().max(1000).optional(),
  homeAddress: z.object({
    street: z.string().max(300).optional(),
    city: z.string().max(100).optional(),
    state: z.string().max(100).optional(),
    pincode: z.string().max(10).optional(),
    lat: z.number().nullable().optional(),
    lng: z.number().nullable().optional(),
    fullAddress: z.string().max(500).optional(),
  }).optional(),
});

export const updateAppointmentSchema = z.object({
  status: z.enum([
    'CONFIRMED', 'CANCELLED', 'RESCHEDULED', 'NO_SHOW',
  ]).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  startTime: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  notes: z.string().max(1000).optional(),
});

// ─── Prescription Schemas ───
export const prescriptionMedicineSchema = z.object({
  name: z.string().min(2).max(100),
  dosage: z.string().min(1).max(50),
  frequency: z.string().min(1).max(50),
  duration: z.string().min(1).max(50),
  timing: z.enum([
    'BEFORE_FOOD', 'AFTER_FOOD', 'WITH_FOOD',
    'EMPTY_STOMACH', 'BEDTIME', 'AS_NEEDED',
  ]),
  instructions: z.string().max(200).optional(),
});

export const createPrescriptionSchema = z.object({
  consultationId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid ID format'),
  patientId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid ID format'),
  diagnosis: z.string().min(2).max(500),
  medicines: z.array(prescriptionMedicineSchema).min(1),
  instructions: z.string().max(1000).optional(),
  followUpDate: z.string().optional(),
});

// ─── SOAP Notes Schema ───
export const soapNotesSchema = z.object({
  consultationId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid ID format'),
  subjective: z.string().min(1).max(2000),
  objective: z.string().min(1).max(2000),
  assessment: z.string().min(1).max(2000),
  plan: z.string().min(1).max(2000),
  followUpDate: z.string().optional(),
  followUpNotes: z.string().max(500).optional(),
});

// ─── Payment Schemas ───
export const createPaymentSchema = z.object({
  appointmentId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid ID format'),
  amount: z.number().positive(),
  currency: z.string().default('INR'),
});

export const verifyPaymentSchema = z.object({
  razorpayOrderId: z.string(),
  razorpayPaymentId: z.string(),
  razorpaySignature: z.string(),
  appointmentId: z.string().optional(),
});

export const createSubscriptionPaymentSchema = z.object({
  planName: z.string().min(1),
  amount: z.number().positive(),
  currency: z.string().default('INR'),
});

export const verifySubscriptionPaymentSchema = z.object({
  razorpayOrderId: z.string(),
  razorpayPaymentId: z.string(),
  razorpaySignature: z.string(),
});

// ─── Notification Schemas ───
export const sendNotificationSchema = z.object({
  userId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid ID format').optional(),
  title: z.string().min(1).max(100),
  body: z.string().min(1).max(500),
  type: z.enum([
    'APPOINTMENT_REMINDER', 'APPOINTMENT_CONFIRMED', 'APPOINTMENT_CANCELLED',
    'MEDICINE_REMINDER', 'DIET_REMINDER', 'WELLNESS_TIP',
    'HEALTH_CAMPAIGN', 'PRESCRIPTION_READY', 'PAYMENT_CONFIRMATION', 'SYSTEM',
  ]),
  channel: z.enum(['PUSH', 'EMAIL', 'SMS', 'IN_APP']).default('IN_APP'),
  data: z.record(z.unknown()).optional(),
  sendToAll: z.boolean().default(false),
});

// ─── Content Schemas ───
export const contentSchema = z.object({
  title: z.string().min(2).max(200),
  description: z.string().max(500),
  type: z.enum(['ARTICLE', 'VIDEO', 'TIP', 'DIET_PLAN', 'EXERCISE']),
  category: z.string().min(2).max(50),
  body: z.string().optional(),
  contentUrl: z.string().url().optional(),
  tags: z.array(z.string()).default([]),
  isPublished: z.boolean().default(false),
});

// ─── Wellness Schemas ───
export const happinessAssessmentSchema = z.object({
  mood: z.number().int().min(1).max(5),
  energyLevel: z.number().int().min(1).max(10),
  sleepHours: z.number().min(0).max(24),
  sleepQuality: z.number().int().min(1).max(10),
  stressLevel: z.number().int().min(1).max(10),
  socialInteraction: z.number().int().min(1).max(10),
  gratitudeNotes: z.string().max(500).optional(),
});

export const wellnessGoalSchema = z.object({
  type: z.enum([
    'STEPS', 'WATER_INTAKE', 'SLEEP', 'EXERCISE',
    'WEIGHT', 'MEDITATION', 'CALORIES',
  ]),
  target: z.number().positive(),
  unit: z.string().min(1).max(20),
  startDate: z.string(),
  endDate: z.string().optional(),
});

export const updateGoalProgressSchema = z.object({
  current: z.number().min(0),
});

// ─── AI Schemas ───
export const aiChatSchema = z.object({
  conversationId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid ID format').optional(),
  message: z.string().min(1).max(2000),
  type: z.enum([
    'PRE_CONSULTATION', 'SYMPTOM_CHECKER',
    'REPORT_ANALYSIS', 'WELLNESS_COACH', 'HEALTH_FAQ',
  ]).default('HEALTH_FAQ'),
  consultationId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid ID format').optional(),
});

export const aiSymptomAssessmentSchema = z.object({
  assessmentType: z.enum(['SYMPTOM_CHECKER', 'PRE_CONSULTATION']),
  answers: z.record(z.string(), z.string()),
});

// ─── Pagination Schema ───
export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
  search: z.string().optional(),
});

// ─── ID Param Schema ───
export const idParamSchema = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid ID format'),
});

// Export types
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type OTPRequestInput = z.infer<typeof otpRequestSchema>;
export type OTPVerifyInput = z.infer<typeof otpVerifySchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type BookAppointmentInput = z.infer<typeof bookAppointmentSchema>;
export type CreatePrescriptionInput = z.infer<typeof createPrescriptionSchema>;
export type CreatePaymentInput = z.infer<typeof createPaymentSchema>;
export type VerifyPaymentInput = z.infer<typeof verifyPaymentSchema>;
export type CreateSubscriptionPaymentInput = z.infer<typeof createSubscriptionPaymentSchema>;
export type VerifySubscriptionPaymentInput = z.infer<typeof verifySubscriptionPaymentSchema>;
export type DoctorSearchInput = z.infer<typeof doctorSearchSchema>;
export type AIChatInput = z.infer<typeof aiChatSchema>;
export type PaginationInput = z.infer<typeof paginationSchema>;
export type ContentInput = z.infer<typeof contentSchema>;
export type HappinessInput = z.infer<typeof happinessAssessmentSchema>;
export type WellnessGoalInput = z.infer<typeof wellnessGoalSchema>;
