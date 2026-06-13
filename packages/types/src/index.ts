// ═══════════════════════════════════════════════════
// Mission100 — Shared TypeScript Types
// ═══════════════════════════════════════════════════

// ─── Roles & Permissions ───
export enum UserRole {
  PATIENT = 'PATIENT',
  DOCTOR = 'DOCTOR',
  STAFF_OPERATOR = 'STAFF_OPERATOR',
  ADMIN = 'ADMIN',
  SUPER_ADMIN = 'SUPER_ADMIN',
}

export enum Permission {
  // Users
  VIEW_USERS = 'VIEW_USERS',
  MANAGE_USERS = 'MANAGE_USERS',
  DELETE_USERS = 'DELETE_USERS',
  // Doctors
  VIEW_DOCTORS = 'VIEW_DOCTORS',
  MANAGE_DOCTORS = 'MANAGE_DOCTORS',
  VERIFY_DOCTORS = 'VERIFY_DOCTORS',
  // Appointments
  VIEW_APPOINTMENTS = 'VIEW_APPOINTMENTS',
  BOOK_APPOINTMENTS = 'BOOK_APPOINTMENTS',
  MANAGE_APPOINTMENTS = 'MANAGE_APPOINTMENTS',
  CANCEL_APPOINTMENTS = 'CANCEL_APPOINTMENTS',
  // Consultations
  VIEW_CONSULTATIONS = 'VIEW_CONSULTATIONS',
  JOIN_CONSULTATIONS = 'JOIN_CONSULTATIONS',
  MANAGE_CONSULTATIONS = 'MANAGE_CONSULTATIONS',
  // Prescriptions
  VIEW_PRESCRIPTIONS = 'VIEW_PRESCRIPTIONS',
  CREATE_PRESCRIPTIONS = 'CREATE_PRESCRIPTIONS',
  // Payments
  VIEW_PAYMENTS = 'VIEW_PAYMENTS',
  MANAGE_PAYMENTS = 'MANAGE_PAYMENTS',
  PROCESS_REFUNDS = 'PROCESS_REFUNDS',
  // Content
  VIEW_CONTENT = 'VIEW_CONTENT',
  MANAGE_CONTENT = 'MANAGE_CONTENT',
  // AI
  USE_AI = 'USE_AI',
  MANAGE_AI = 'MANAGE_AI',
  VIEW_AI_LOGS = 'VIEW_AI_LOGS',
  // Notifications
  SEND_NOTIFICATIONS = 'SEND_NOTIFICATIONS',
  // Reports
  VIEW_REPORTS = 'VIEW_REPORTS',
  EXPORT_REPORTS = 'EXPORT_REPORTS',
  // Roles
  MANAGE_ROLES = 'MANAGE_ROLES',
  // Settings
  MANAGE_SETTINGS = 'MANAGE_SETTINGS',
}

// Role → Permission mapping
export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  [UserRole.PATIENT]: [
    Permission.BOOK_APPOINTMENTS,
    Permission.VIEW_APPOINTMENTS,
    Permission.CANCEL_APPOINTMENTS,
    Permission.VIEW_CONSULTATIONS,
    Permission.JOIN_CONSULTATIONS,
    Permission.VIEW_PRESCRIPTIONS,
    Permission.VIEW_CONTENT,
    Permission.USE_AI,
  ],
  [UserRole.DOCTOR]: [
    Permission.VIEW_APPOINTMENTS,
    Permission.MANAGE_APPOINTMENTS,
    Permission.VIEW_CONSULTATIONS,
    Permission.JOIN_CONSULTATIONS,
    Permission.MANAGE_CONSULTATIONS,
    Permission.VIEW_PRESCRIPTIONS,
    Permission.CREATE_PRESCRIPTIONS,
    Permission.VIEW_CONTENT,
    Permission.USE_AI,
  ],
  [UserRole.STAFF_OPERATOR]: [
    Permission.VIEW_USERS,
    Permission.VIEW_DOCTORS,
    Permission.VIEW_APPOINTMENTS,
    Permission.MANAGE_APPOINTMENTS,
    Permission.VIEW_CONSULTATIONS,
    Permission.VIEW_PRESCRIPTIONS,
    Permission.VIEW_CONTENT,
    Permission.SEND_NOTIFICATIONS,
  ],
  [UserRole.ADMIN]: [
    Permission.VIEW_USERS,
    Permission.MANAGE_USERS,
    Permission.VIEW_DOCTORS,
    Permission.MANAGE_DOCTORS,
    Permission.VERIFY_DOCTORS,
    Permission.VIEW_APPOINTMENTS,
    Permission.MANAGE_APPOINTMENTS,
    Permission.CANCEL_APPOINTMENTS,
    Permission.VIEW_CONSULTATIONS,
    Permission.MANAGE_CONSULTATIONS,
    Permission.VIEW_PRESCRIPTIONS,
    Permission.VIEW_PAYMENTS,
    Permission.MANAGE_PAYMENTS,
    Permission.PROCESS_REFUNDS,
    Permission.VIEW_CONTENT,
    Permission.MANAGE_CONTENT,
    Permission.USE_AI,
    Permission.MANAGE_AI,
    Permission.VIEW_AI_LOGS,
    Permission.SEND_NOTIFICATIONS,
    Permission.VIEW_REPORTS,
    Permission.EXPORT_REPORTS,
  ],
  [UserRole.SUPER_ADMIN]: Object.values(Permission),
};

// ─── User Types ───
export interface User {
  id: string;
  email: string;
  phone?: string;
  role: UserRole;
  isActive: boolean;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
  profile?: UserProfile;
}

export interface UserProfile {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  dateOfBirth?: string;
  gender?: Gender;
  bloodGroup?: BloodGroup;
  height?: number;
  weight?: number;
  avatarUrl?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
}

export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
  OTHER = 'OTHER',
  PREFER_NOT_TO_SAY = 'PREFER_NOT_TO_SAY',
}

export enum BloodGroup {
  A_POSITIVE = 'A_POSITIVE',
  A_NEGATIVE = 'A_NEGATIVE',
  B_POSITIVE = 'B_POSITIVE',
  B_NEGATIVE = 'B_NEGATIVE',
  AB_POSITIVE = 'AB_POSITIVE',
  AB_NEGATIVE = 'AB_NEGATIVE',
  O_POSITIVE = 'O_POSITIVE',
  O_NEGATIVE = 'O_NEGATIVE',
}

// ─── Medical History ───
export interface MedicalHistory {
  id: string;
  userId: string;
  condition: string;
  diagnosedDate?: string;
  status: MedicalConditionStatus;
  notes?: string;
}

export enum MedicalConditionStatus {
  ACTIVE = 'ACTIVE',
  RESOLVED = 'RESOLVED',
  CHRONIC = 'CHRONIC',
  MANAGED = 'MANAGED',
}

export interface Allergy {
  id: string;
  userId: string;
  allergen: string;
  severity: AllergySeverity;
  reaction?: string;
}

export enum AllergySeverity {
  MILD = 'MILD',
  MODERATE = 'MODERATE',
  SEVERE = 'SEVERE',
  LIFE_THREATENING = 'LIFE_THREATENING',
}

export interface Medication {
  id: string;
  userId: string;
  name: string;
  dosage: string;
  frequency: string;
  startDate: string;
  endDate?: string;
  prescribedBy?: string;
  isActive: boolean;
}

// ─── Doctor Types ───
export interface Doctor {
  id: string;
  userId: string;
  user?: User;
  registrationNumber: string;
  specialization: string;
  department: string;
  experience: number;
  qualification: string;
  bio?: string;
  consultationFee: number;
  onlineConsultationFee: number;
  rating: number;
  totalReviews: number;
  isVerified: boolean;
  isAvailableOnline: boolean;
  isAvailableOffline: boolean;
  languages: string[];
  schedules?: DoctorSchedule[];
}

export interface DoctorSchedule {
  id: string;
  doctorId: string;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
  slotDuration: number;
  isActive: boolean;
  consultationType: ConsultationType;
}

export enum DayOfWeek {
  MONDAY = 'MONDAY',
  TUESDAY = 'TUESDAY',
  WEDNESDAY = 'WEDNESDAY',
  THURSDAY = 'THURSDAY',
  FRIDAY = 'FRIDAY',
  SATURDAY = 'SATURDAY',
  SUNDAY = 'SUNDAY',
}

export enum ConsultationType {
  ONLINE = 'ONLINE',
  OFFLINE = 'OFFLINE',
  BOTH = 'BOTH',
}

// ─── Appointment Types ───
export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  patient?: User;
  doctor?: Doctor;
  date: string;
  startTime: string;
  endTime: string;
  type: ConsultationType;
  status: AppointmentStatus;
  reason?: string;
  notes?: string;
  paymentId?: string;
  payment?: Payment;
  consultation?: Consultation;
  createdAt: string;
}

export enum AppointmentStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  NO_SHOW = 'NO_SHOW',
  RESCHEDULED = 'RESCHEDULED',
}

// ─── Consultation Types ───
export interface Consultation {
  id: string;
  appointmentId: string;
  appointment?: Appointment;
  roomUrl?: string;
  roomToken?: string;
  startedAt?: string;
  endedAt?: string;
  duration?: number;
  status: ConsultationStatus;
  aiSummary?: AISummary;
  soapNotes?: SOAPNotes;
  followUpDate?: string;
  followUpNotes?: string;
  prescription?: Prescription;
  recordings?: string[];
}

export enum ConsultationStatus {
  WAITING = 'WAITING',
  AI_CONSULTATION = 'AI_CONSULTATION',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export interface AISummary {
  symptoms: string[];
  severity: SeverityLevel;
  duration: string;
  possibleConditions: string[];
  currentMedications: string[];
  allergies: string[];
  vitalSigns?: Record<string, string>;
  summary: string;
  recommendations: string[];
}

export enum SeverityLevel {
  LOW = 'LOW',
  MODERATE = 'MODERATE',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export interface SOAPNotes {
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
}

// ─── Prescription Types ───
export interface Prescription {
  id: string;
  consultationId: string;
  doctorId: string;
  patientId: string;
  doctor?: Doctor;
  patient?: User;
  diagnosis: string;
  medicines: PrescriptionMedicine[];
  instructions?: string;
  followUpDate?: string;
  pdfUrl?: string;
  handwrittenUrl?: string;
  createdAt: string;
}

export interface PrescriptionMedicine {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  timing: MedicineTiming;
  instructions?: string;
}

export enum MedicineTiming {
  BEFORE_FOOD = 'BEFORE_FOOD',
  AFTER_FOOD = 'AFTER_FOOD',
  WITH_FOOD = 'WITH_FOOD',
  EMPTY_STOMACH = 'EMPTY_STOMACH',
  BEDTIME = 'BEDTIME',
  AS_NEEDED = 'AS_NEEDED',
}

// ─── Payment Types ───
export interface Payment {
  id: string;
  userId: string;
  appointmentId?: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  method?: PaymentMethod;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  invoiceUrl?: string;
  refundAmount?: number;
  refundReason?: string;
  createdAt: string;
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
  PARTIALLY_REFUNDED = 'PARTIALLY_REFUNDED',
}

export enum PaymentMethod {
  UPI = 'UPI',
  CREDIT_CARD = 'CREDIT_CARD',
  DEBIT_CARD = 'DEBIT_CARD',
  NET_BANKING = 'NET_BANKING',
  WALLET = 'WALLET',
}

// ─── Notification Types ───
export interface Notification {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: NotificationType;
  channel: NotificationChannel;
  data?: Record<string, unknown>;
  isRead: boolean;
  sentAt: string;
}

export enum NotificationType {
  APPOINTMENT_REMINDER = 'APPOINTMENT_REMINDER',
  APPOINTMENT_CONFIRMED = 'APPOINTMENT_CONFIRMED',
  APPOINTMENT_CANCELLED = 'APPOINTMENT_CANCELLED',
  MEDICINE_REMINDER = 'MEDICINE_REMINDER',
  DIET_REMINDER = 'DIET_REMINDER',
  WELLNESS_TIP = 'WELLNESS_TIP',
  HEALTH_CAMPAIGN = 'HEALTH_CAMPAIGN',
  PRESCRIPTION_READY = 'PRESCRIPTION_READY',
  PAYMENT_CONFIRMATION = 'PAYMENT_CONFIRMATION',
  SYSTEM = 'SYSTEM',
}

export enum NotificationChannel {
  PUSH = 'PUSH',
  EMAIL = 'EMAIL',
  SMS = 'SMS',
  IN_APP = 'IN_APP',
}

// ─── Health & Wellness Types ───
export interface HealthContent {
  id: string;
  title: string;
  description: string;
  type: ContentType;
  category: string;
  thumbnailUrl?: string;
  contentUrl?: string;
  body?: string;
  tags: string[];
  isPublished: boolean;
  authorId: string;
  createdAt: string;
}

export enum ContentType {
  ARTICLE = 'ARTICLE',
  VIDEO = 'VIDEO',
  TIP = 'TIP',
  DIET_PLAN = 'DIET_PLAN',
  EXERCISE = 'EXERCISE',
}

export interface HappinessAssessment {
  id: string;
  userId: string;
  date: string;
  mood: MoodLevel;
  energyLevel: number;
  sleepHours: number;
  sleepQuality: number;
  stressLevel: number;
  socialInteraction: number;
  gratitudeNotes?: string;
  happinessScore: number;
}

export enum MoodLevel {
  VERY_SAD = 1,
  SAD = 2,
  NEUTRAL = 3,
  HAPPY = 4,
  VERY_HAPPY = 5,
}

export interface WellnessGoal {
  id: string;
  userId: string;
  type: WellnessGoalType;
  target: number;
  current: number;
  unit: string;
  startDate: string;
  endDate?: string;
  isCompleted: boolean;
}

export enum WellnessGoalType {
  STEPS = 'STEPS',
  WATER_INTAKE = 'WATER_INTAKE',
  SLEEP = 'SLEEP',
  EXERCISE = 'EXERCISE',
  WEIGHT = 'WEIGHT',
  MEDITATION = 'MEDITATION',
  CALORIES = 'CALORIES',
}

// ─── AI Conversation Types ───
export interface AIConversation {
  id: string;
  userId: string;
  consultationId?: string;
  type: AIConversationType;
  messages: AIMessage[];
  summary?: AISummary;
  createdAt: string;
  completedAt?: string;
}

export enum AIConversationType {
  PRE_CONSULTATION = 'PRE_CONSULTATION',
  SYMPTOM_CHECKER = 'SYMPTOM_CHECKER',
  REPORT_ANALYSIS = 'REPORT_ANALYSIS',
  WELLNESS_COACH = 'WELLNESS_COACH',
  HEALTH_FAQ = 'HEALTH_FAQ',
}

export interface AIMessage {
  role: 'system' | 'assistant' | 'user';
  content: string;
  timestamp: string;
}

// ─── API Response Types ───
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
}

// ─── Dashboard Types ───
export interface PatientDashboard {
  upcomingAppointments: Appointment[];
  healthScore: number;
  wellnessTips: HealthContent[];
  dietRecommendations: HealthContent[];
  recentConsultations: Consultation[];
  happinessScore: number;
  activeGoals: WellnessGoal[];
  medicineReminders: Medication[];
}

export interface DoctorDashboard {
  todayAppointments: Appointment[];
  upcomingConsultations: Appointment[];
  pendingPrescriptions: number;
  totalPatients: number;
  monthlyRevenue: number;
  rating: number;
  recentReviews: DoctorReview[];
}

export interface AdminDashboard {
  totalPatients: number;
  totalDoctors: number;
  activeConsultations: number;
  todayAppointments: number;
  monthlyRevenue: number;
  revenueGrowth: number;
  platformHealth: PlatformHealth;
  recentActivity: AuditLogEntry[];
}

export interface PlatformHealth {
  uptime: number;
  apiLatency: number;
  errorRate: number;
  activeUsers: number;
}

export interface DoctorReview {
  id: string;
  patientName: string;
  rating: number;
  comment?: string;
  date: string;
}

export interface AuditLogEntry {
  id: string;
  userId: string;
  userName: string;
  action: string;
  resource: string;
  resourceId?: string;
  details?: Record<string, unknown>;
  ipAddress: string;
  timestamp: string;
}
