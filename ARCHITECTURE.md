# Mission100 — Architecture Design Document

> **Version**: 1.1  
> **Last Updated**: 2026-12-08  
> **Status**: Active (MongoDB Atlas + Mongoose live in `apps/api`; mobile app implemented in Flutter `apps/mobile` v2.1.0+11)  
> **Migration Target**: PostgreSQL + Prisma → MongoDB Atlas + Mongoose (Completed)

---

## Table of Contents

1. [System Overview](#1-system-overview)
2. [MongoDB Schema Design](#2-mongodb-schema-design)
3. [API Route Design](#3-api-route-design)
4. [Backend Architecture](#4-backend-architecture)
5. [Mobile App Architecture](#5-mobile-app-architecture)
6. [Security Architecture](#6-security-architecture)
7. [Scalability Strategy](#7-scalability-strategy)
8. [Migration Strategy](#8-migration-strategy)

---

## 1. System Overview

### 1.1 Monorepo Structure

```
Mission100/
├── apps/
│   ├── api/          → Express.js + TypeScript (Backend)
│   ├── mobile/       → Expo/React Native (Patient Mobile)
│   ├── web/          → React + Vite (Patient Web)
│   ├── doctor/       → React + Vite (Doctor Portal)
│   └── admin/        → React + Vite (Admin Dashboard)
├── packages/
│   ├── types/        → Shared TypeScript interfaces & enums
│   ├── utils/        → Shared utility functions
│   ├── validation/   → Shared Zod validation schemas
│   ├── config/       → Shared TSConfig & build configs
├── turbo.json        → Turborepo pipeline configuration
├── pnpm-workspace.yaml
└── ARCHITECTURE.md   → This document
```

### 1.2 Technology Stack

| Layer | Current | Target |
|-------|---------|--------|
| Database | PostgreSQL + Prisma | MongoDB Atlas + Mongoose |
| Cache | None | Redis |
| Auth | JWT + bcrypt | JWT + bcrypt + Refresh Tokens |
| Payments | Razorpay | Razorpay |
| Video | Daily.co | Daily.co |
| AI | OpenAI GPT-4o | OpenAI GPT-4o |
| Storage | AWS S3 | AWS S3 |
| SMS | Twilio | Twilio |
| Email | SMTP | SMTP |
| Notifications | FCM | FCM + Push Notifications |

### 1.3 High-Level Architecture Diagram

```mermaid
graph TB
    subgraph Clients
        Mobile[Expo Mobile App]
        Web[React Web App]
        Doctor[Doctor Portal]
        Admin[Admin Dashboard]
    end

    subgraph API Gateway
        Express[Express.js API Server]
        RateLimit[Rate Limiter]
        Auth[JWT Auth Middleware]
        RBAC[RBAC Middleware]
    end

    subgraph Services
        AuthService[Auth Service]
        UserService[User Service]
        DoctorService[Doctor Service]
        ApptService[Appointment Service]
        ConsultService[Consultation Service]
        AIService[AI Service]
        HealthService[Health Service]
        PaymentService[Payment Service]
        NotifService[Notification Service]
    end

    subgraph Data Layer
        MongoDB[MongoDB Atlas Cluster]
        Redis[Redis Cache]
        S3[AWS S3 Storage]
    end

    subgraph External
        Razorpay[Razorpay Payments]
        DailyCo[Daily.co Video]
        OpenAI[OpenAI API]
        FCM[Firebase FCM]
        Twilio[Twilio SMS]
    end

    Mobile --> Express
    Web --> Express
    Doctor --> Express
    Admin --> Express

    Express --> RateLimit --> Auth --> RBAC
    RBAC --> AuthService
    RBAC --> UserService
    RBAC --> DoctorService
    RBAC --> ApptService
    RBAC --> ConsultService
    RBAC --> AIService
    RBAC --> HealthService
    RBAC --> PaymentService
    RBAC --> NotifService

    AuthService --> MongoDB
    AuthService --> Redis
    UserService --> MongoDB
    DoctorService --> MongoDB
    ApptService --> MongoDB
    ApptService --> Redis
    ConsultService --> MongoDB
    ConsultService --> DailyCo
    AIService --> MongoDB
    AIService --> OpenAI
    HealthService --> MongoDB
    PaymentService --> MongoDB
    PaymentService --> Razorpay
    NotifService --> MongoDB
    NotifService --> FCM
    NotifService --> Twilio

    ConsultService --> S3
    UserService --> S3
```

---

## 2. MongoDB Schema Design

### 2.1 Design Principles

- **Embedding vs Referencing**: Frequently accessed together data is embedded; independently queried data is referenced
- **Sub-documents** for: UserProfile, MedicalHistory items, Allergies, Medications, DoctorSchedules, PrescriptionMedicines
- **References** for: Appointments, Consultations, Payments, Notifications — these are independently queried and paginated
- **Compound indexes** optimized for the most common query patterns
- **Soft deletes** via `isActive` flags instead of hard deletes for audit compliance
- **Timestamps** on every document via Mongoose `timestamps: true`

### 2.2 Embedding Strategy Diagram

```mermaid
graph LR
    subgraph Embedded in User
        Profile[UserProfile]
        Medical[MedicalHistory items]
        Allergies[Allergy items]
        Meds[Medication items]
    end

    subgraph Embedded in Doctor
        Schedules[DoctorSchedule items]
    end

    subgraph Embedded in Consultation
        SOAP[SOAP Notes]
        AISummary[AI Summary]
        Messages[AI Messages sub-docs]
    end

    subgraph Embedded in Prescription
        RxMeds[PrescriptionMedicine items]
    end

    subgraph Referenced - Separate Collections
        Appt[Appointment]
        Consult[Consultation]
        Pay[Payment]
        Notif[Notification]
        Content[HealthContent]
        Fitness[FitnessLog]
        Diet[DietPlan]
        HealthScore[HealthScore]
        Symptom[SymptomAssessment]
        Ayurveda[AyurvedaProfile]
        Longevity[LongevityProfile]
        Audit[AuditLog]
    end
```

### 2.3 Mongoose Models

---

#### 2.3.1 User Model

**Collection**: `users`  
**Strategy**: Embed profile + medical data; reference appointments/payments separately

```typescript
// apps/api/src/models/User.ts

const UserProfileSchema = new Schema({
  firstName:    { type: String, required: true, trim: true, maxlength: 50 },
  lastName:     { type: String, required: true, trim: true, maxlength: 50 },
  dateOfBirth:  { type: Date },
  gender:       { type: String, enum: ['MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY'] },
  bloodGroup:   { type: String, enum: ['A_POSITIVE', 'A_NEGATIVE', 'B_POSITIVE', 'B_NEGATIVE',
                                       'AB_POSITIVE', 'AB_NEGATIVE', 'O_POSITIVE', 'O_NEGATIVE'] },
  height:       { type: Number, min: 0, max: 300 },
  weight:       { type: Number, min: 0, max: 500 },
  avatarUrl:    { type: String },
  address:      { type: String, maxlength: 200 },
  city:         { type: String, maxlength: 50 },
  state:        { type: String, maxlength: 50 },
  pincode:      { type: String, match: /^\d{6}$/ },
  emergencyContact: { type: String, maxlength: 100 },
  emergencyPhone:   { type: String, match: /^\+?[1-9]\d{9,14}$/ },
}, { _id: false });

const MedicalHistoryItemSchema = new Schema({
  condition:     { type: String, required: true, maxlength: 200 },
  diagnosedDate: { type: Date },
  status:        { type: String, enum: ['ACTIVE', 'RESOLVED', 'CHRONIC', 'MANAGED'], default: 'ACTIVE' },
  notes:         { type: String, maxlength: 500 },
}, { _id: true, timestamps: true });

const AllergyItemSchema = new Schema({
  allergen:  { type: String, required: true, maxlength: 100 },
  severity:  { type: String, enum: ['MILD', 'MODERATE', 'SEVERE', 'LIFE_THREATENING'], required: true },
  reaction:  { type: String, maxlength: 200 },
}, { _id: true });

const MedicationItemSchema = new Schema({
  name:         { type: String, required: true, maxlength: 100 },
  dosage:       { type: String, required: true, maxlength: 50 },
  frequency:    { type: String, required: true, maxlength: 50 },
  startDate:    { type: Date, required: true },
  endDate:      { type: Date },
  prescribedBy: { type: String },
  isActive:     { type: Boolean, default: true },
}, { _id: true, timestamps: true });

const UserSchema = new Schema({
  email:        { type: String, required: true, unique: true, lowercase: true, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  phone:        { type: String, sparse: true, unique: true, match: /^\+?[1-9]\d{9,14}$/ },
  passwordHash: { type: String },
  role:         { type: String, enum: ['PATIENT', 'DOCTOR', 'STAFF_OPERATOR', 'ADMIN', 'SUPER_ADMIN'],
                  required: true, default: 'PATIENT' },
  isActive:     { type: Boolean, default: true },
  isVerified:   { type: Boolean, default: false },
  googleId:     { type: String, sparse: true, unique: true },
  fcmToken:     { type: String },
  lastLoginAt:  { type: Date },

  // Embedded sub-documents
  profile:          UserProfileSchema,
  medicalHistory:   [MedicalHistoryItemSchema],
  allergies:        [AllergyItemSchema],
  medications:      [MedicationItemSchema],
}, {
  timestamps: true,
  collection: 'users',
});

// Indexes
UserSchema.index({ email: 1 }, { unique: true });
UserSchema.index({ phone: 1 }, { sparse: true, unique: true });
UserSchema.index({ role: 1 });
UserSchema.index({ googleId: 1 }, { sparse: true, unique: true });
UserSchema.index({ 'profile.firstName': 1, 'profile.lastName': 1 });
UserSchema.index({ isActive: 1, role: 1 });
UserSchema.index({ createdAt: -1 });

// Virtual for full name
UserSchema.virtual('fullName').get(function() {
  return this.profile ? `${this.profile.firstName} ${this.profile.lastName}` : '';
});

export const User = model('User', UserSchema);
```

---

#### 2.3.2 Doctor Model

**Collection**: `doctors`  
**Strategy**: Embed schedules; reference from appointments/prescriptions

```typescript
// apps/api/src/models/Doctor.ts

const DoctorScheduleSchema = new Schema({
  dayOfWeek:        { type: String, enum: ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY'],
                     required: true },
  startTime:        { type: String, required: true, match: /^\d{2}:\d{2}$/ },
  endTime:          { type: String, required: true, match: /^\d{2}:\d{2}$/ },
  slotDuration:     { type: Number, default: 30, min: 10, max: 120 },
  isActive:         { type: Boolean, default: true },
  consultationType: { type: String, enum: ['ONLINE', 'OFFLINE', 'BOTH'], default: 'BOTH' },
}, { _id: true, timestamps: true });

const DoctorSchema = new Schema({
  userId:                { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  registrationNumber:    { type: String, required: true, unique: true },
  specialization:        { type: String, required: true },
  department:            { type: String, required: true },
  experience:            { type: Number, required: true, min: 0 },
  qualification:         { type: String, required: true },
  bio:                   { type: String, maxlength: 1000 },
  consultationFee:       { type: Number, default: 500, min: 0 },
  onlineConsultationFee: { type: Number, default: 400, min: 0 },
  rating:                { type: Number, default: 0, min: 0, max: 5 },
  totalReviews:          { type: Number, default: 0 },
  totalConsultations:    { type: Number, default: 0 },
  isVerified:            { type: Boolean, default: false },
  isAvailableOnline:     { type: Boolean, default: true },
  isAvailableOffline:    { type: Boolean, default: true },
  languages:             { type: [String], default: ['English', 'Hindi'] },

  // Embedded schedules
  schedules: [DoctorScheduleSchema],
}, {
  timestamps: true,
  collection: 'doctors',
});

// Indexes
DoctorSchema.index({ userId: 1 }, { unique: true });
DoctorSchema.index({ registrationNumber: 1 }, { unique: true });
DoctorSchema.index({ specialization: 1 });
DoctorSchema.index({ department: 1 });
DoctorSchema.index({ rating: -1 });
DoctorSchema.index({ isVerified: 1, isAvailableOnline: 1 });
DoctorSchema.index({ consultationFee: 1 });
DoctorSchema.index({ specialization: 1, rating: -1, isVerified: 1 }); // Compound for search
DoctorSchema.index({ '$**': 'text' }); // Text search on bio, specialization, department

export const Doctor = model('Doctor', DoctorSchema);
```

---

#### 2.3.3 DoctorReview Model

**Collection**: `doctor_reviews`

```typescript
// apps/api/src/models/DoctorReview.ts

const DoctorReviewSchema = new Schema({
  doctorId:  { type: Schema.Types.ObjectId, ref: 'Doctor', required: true },
  patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  rating:    { type: Number, required: true, min: 1, max: 5 },
  comment:   { type: String, maxlength: 500 },
}, {
  timestamps: true,
  collection: 'doctor_reviews',
});

DoctorReviewSchema.index({ doctorId: 1, patientId: 1 }, { unique: true });
DoctorReviewSchema.index({ doctorId: 1, createdAt: -1 });
DoctorReviewSchema.index({ rating: 1 });

export const DoctorReview = model('DoctorReview', DoctorReviewSchema);
```

---

#### 2.3.4 Appointment Model

**Collection**: `appointments`  
**Strategy**: Separate collection — heavily queried independently with pagination + filtering

```typescript
// apps/api/src/models/Appointment.ts

const AppointmentSchema = new Schema({
  patientId:  { type: Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId:   { type: Schema.Types.ObjectId, ref: 'Doctor', required: true },
  date:       { type: Date, required: true },
  startTime:  { type: String, required: true, match: /^\d{2}:\d{2}$/ },
  endTime:    { type: String, required: true, match: /^\d{2}:\d{2}$/ },
  type:       { type: String, enum: ['ONLINE', 'OFFLINE'], required: true },
  status:     { type: String, enum: ['PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED',
                                    'CANCELLED', 'NO_SHOW', 'RESCHEDULED'],
               default: 'PENDING', required: true },
  reason:     { type: String, maxlength: 500 },
  notes:      { type: String, maxlength: 1000 },
}, {
  timestamps: true,
  collection: 'appointments',
});

// Indexes
AppointmentSchema.index({ patientId: 1, date: -1 });
AppointmentSchema.index({ doctorId: 1, date: -1 });
AppointmentSchema.index({ date: 1, status: 1 });
AppointmentSchema.index({ status: 1 });
AppointmentSchema.index({ patientId: 1, status: 1 });
AppointmentSchema.index({ doctorId: 1, status: 1, date: 1 }); // Doctor's daily schedule query
AppointmentSchema.index({ createdAt: -1 });

export const Appointment = model('Appointment', AppointmentSchema);
```

---

#### 2.3.5 Consultation Model

**Collection**: `consultations`  
**Strategy**: Separate collection with embedded SOAP notes and AI summary

```typescript
// apps/api/src/models/Consultation.ts

const AISummarySchema = new Schema({
  symptoms:           { type: [String], default: [] },
  severity:           { type: String, enum: ['LOW', 'MODERATE', 'HIGH', 'CRITICAL'] },
  duration:           { type: String },
  possibleConditions: { type: [String], default: [] },
  currentMedications: { type: [String], default: [] },
  allergies:          { type: [String], default: [] },
  vitalSigns:         { type: Map, of: String },
  summary:            { type: String },
  recommendations:    { type: [String], default: [] },
}, { _id: false });

const SOAPNotesSchema = new Schema({
  subjective: { type: String, maxlength: 2000 },
  objective:  { type: String, maxlength: 2000 },
  assessment: { type: String, maxlength: 2000 },
  plan:       { type: String, maxlength: 2000 },
}, { _id: false });

const AIMessageSchema = new Schema({
  role:      { type: String, enum: ['system', 'assistant', 'user'], required: true },
  content:   { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
}, { _id: true });

const ConsultationSchema = new Schema({
  appointmentId:  { type: Schema.Types.ObjectId, ref: 'Appointment', required: true, unique: true },
  roomUrl:        { type: String },
  roomToken:      { type: String },
  startedAt:      { type: Date },
  endedAt:        { type: Date },
  duration:       { type: Number, min: 0 }, // minutes
  status:         { type: String, enum: ['WAITING', 'AI_CONSULTATION', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
                   default: 'WAITING' },

  // Embedded clinical data
  aiSummary:      AISummarySchema,
  soapNotes:      SOAPNotesSchema,
  aiMessages:     [AIMessageSchema],

  followUpDate:   { type: Date },
  followUpNotes:  { type: String, maxlength: 500 },
  recordings:     { type: [String], default: [] },
}, {
  timestamps: true,
  collection: 'consultations',
});

// Indexes
ConsultationSchema.index({ appointmentId: 1 }, { unique: true });
ConsultationSchema.index({ status: 1 });
ConsultationSchema.index({ startedAt: -1 });

export const Consultation = model('Consultation', ConsultationSchema);
```

---

#### 2.3.6 Prescription Model

**Collection**: `prescriptions`  
**Strategy**: Separate collection with embedded medicine items

```typescript
// apps/api/src/models/Prescription.ts

const PrescriptionMedicineSchema = new Schema({
  name:        { type: String, required: true, maxlength: 100 },
  dosage:      { type: String, required: true, maxlength: 50 },
  frequency:   { type: String, required: true, maxlength: 50 },
  duration:    { type: String, required: true, maxlength: 50 },
  timing:      { type: String, enum: ['BEFORE_FOOD', 'AFTER_FOOD', 'WITH_FOOD',
                                      'EMPTY_STOMACH', 'BEDTIME', 'AS_NEEDED'], required: true },
  instructions: { type: String, maxlength: 200 },
}, { _id: true });

const PrescriptionSchema = new Schema({
  consultationId: { type: Schema.Types.ObjectId, ref: 'Consultation', required: true, unique: true },
  doctorId:       { type: Schema.Types.ObjectId, ref: 'Doctor', required: true },
  patientId:      { type: Schema.Types.ObjectId, ref: 'User', required: true },
  diagnosis:      { type: String, required: true, maxlength: 500 },

  // Embedded medicines
  medicines:      [PrescriptionMedicineSchema],

  instructions:   { type: String, maxlength: 1000 },
  followUpDate:   { type: Date },
  pdfUrl:         { type: String },
  handwrittenUrl: { type: String },
}, {
  timestamps: true,
  collection: 'prescriptions',
});

// Indexes
PrescriptionSchema.index({ consultationId: 1 }, { unique: true });
PrescriptionSchema.index({ doctorId: 1, createdAt: -1 });
PrescriptionSchema.index({ patientId: 1, createdAt: -1 });

export const Prescription = model('Prescription', PrescriptionSchema);
```

---

#### 2.3.7 Payment Model

**Collection**: `payments`

```typescript
// apps/api/src/models/Payment.ts

const PaymentSchema = new Schema({
  userId:            { type: Schema.Types.ObjectId, ref: 'User', required: true },
  appointmentId:     { type: Schema.Types.ObjectId, ref: 'Appointment', sparse: true, unique: true },
  amount:            { type: Number, required: true, min: 0 },
  currency:          { type: String, default: 'INR', maxlength: 3 },
  status:            { type: String, enum: ['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED',
                                            'REFUNDED', 'PARTIALLY_REFUNDED'],
                     default: 'PENDING', required: true },
  method:            { type: String, enum: ['UPI', 'CREDIT_CARD', 'DEBIT_CARD', 'NET_BANKING', 'WALLET'] },
  razorpayOrderId:   { type: String, sparse: true, unique: true },
  razorpayPaymentId: { type: String, sparse: true, unique: true },
  razorpaySignature: { type: String },
  invoiceUrl:        { type: String },
  refundAmount:      { type: Number, min: 0 },
  refundReason:      { type: String, maxlength: 500 },
}, {
  timestamps: true,
  collection: 'payments',
});

// Indexes
PaymentSchema.index({ userId: 1, createdAt: -1 });
PaymentSchema.index({ appointmentId: 1 }, { sparse: true, unique: true });
PaymentSchema.index({ status: 1 });
PaymentSchema.index({ razorpayOrderId: 1 }, { sparse: true, unique: true });
PaymentSchema.index({ createdAt: -1 });

export const Payment = model('Payment', PaymentSchema);
```

---

#### 2.3.8 Notification Model

**Collection**: `notifications`

```typescript
// apps/api/src/models/Notification.ts

const NotificationSchema = new Schema({
  userId:   { type: Schema.Types.ObjectId, ref: 'User', required: true },
  title:    { type: String, required: true, maxlength: 100 },
  body:     { type: String, required: true, maxlength: 500 },
  type:     { type: String, enum: ['APPOINTMENT_REMINDER', 'APPOINTMENT_CONFIRMED',
                                    'APPOINTMENT_CANCELLED', 'MEDICINE_REMINDER',
                                    'DIET_REMINDER', 'WELLNESS_TIP', 'HEALTH_CAMPAIGN',
                                    'PRESCRIPTION_READY', 'PAYMENT_CONFIRMATION', 'SYSTEM'],
             required: true },
  channel:  { type: String, enum: ['PUSH', 'EMAIL', 'SMS', 'IN_APP'], default: 'IN_APP' },
  data:     { type: Schema.Types.Mixed },
  isRead:   { type: Boolean, default: false },
  sentAt:   { type: Date, default: Date.now },
}, {
  timestamps: true,
  collection: 'notifications',
});

// Indexes
NotificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });
NotificationSchema.index({ userId: 1, createdAt: -1 });
NotificationSchema.index({ type: 1 });
NotificationSchema.index({ isRead: 1 });

// TTL index for auto-cleanup of old read notifications (90 days)
NotificationSchema.index({ sentAt: 1 }, { expireAfterSeconds: 7776000, partialFilterExpression: { isRead: true } });

export const Notification = model('Notification', NotificationSchema);
```

---

#### 2.3.9 HealthContent Model

**Collection**: `health_content`

```typescript
// apps/api/src/models/HealthContent.ts

const HealthContentSchema = new Schema({
  title:        { type: String, required: true, maxlength: 200 },
  description:  { type: String, maxlength: 500 },
  type:         { type: String, enum: ['ARTICLE', 'VIDEO', 'TIP', 'DIET_PLAN', 'EXERCISE'], required: true },
  category:     { type: String, required: true, maxlength: 50 },
  thumbnailUrl: { type: String },
  contentUrl:   { type: String },
  body:         { type: String },
  tags:         { type: [String], default: [] },
  isPublished:  { type: Boolean, default: false },
  authorId:     { type: Schema.Types.ObjectId, ref: 'User', required: true },
  viewCount:    { type: Number, default: 0 },
}, {
  timestamps: true,
  collection: 'health_content',
});

// Indexes
HealthContentSchema.index({ type: 1, isPublished: 1 });
HealthContentSchema.index({ category: 1, isPublished: 1 });
HealthContentSchema.index({ isPublished: 1, createdAt: -1 });
HealthContentSchema.index({ tags: 1 });
HealthContentSchema.index({ '$**': 'text' }); // Full-text search

export const HealthContent = model('HealthContent', HealthContentSchema);
```

---

#### 2.3.10 AIConversation Model

**Collection**: `ai_conversations`

```typescript
// apps/api/src/models/AIConversation.ts

const AIMessageSubSchema = new Schema({
  role:      { type: String, enum: ['system', 'assistant', 'user'], required: true },
  content:   { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
}, { _id: true });

const AISummarySubSchema = new Schema({
  symptoms:           { type: [String], default: [] },
  severity:           { type: String, enum: ['LOW', 'MODERATE', 'HIGH', 'CRITICAL'] },
  duration:           { type: String },
  possibleConditions: { type: [String], default: [] },
  currentMedications: { type: [String], default: [] },
  allergies:          { type: [String], default: [] },
  vitalSigns:         { type: Map, of: String },
  summary:            { type: String },
  recommendations:    { type: [String], default: [] },
}, { _id: false });

const AIConversationSchema = new Schema({
  userId:          { type: Schema.Types.ObjectId, ref: 'User', required: true },
  consultationId:  { type: Schema.Types.ObjectId, ref: 'Consultation', sparse: true },
  type:            { type: String, enum: ['PRE_CONSULTATION', 'SYMPTOM_CHECKER',
                                          'REPORT_ANALYSIS', 'WELLNESS_COACH', 'HEALTH_FAQ'],
                    required: true },
  messages:        [AIMessageSubSchema],
  summary:         AISummarySubSchema,
  completedAt:     { type: Date },
}, {
  timestamps: true,
  collection: 'ai_conversations',
});

// Indexes
AIConversationSchema.index({ userId: 1, createdAt: -1 });
AIConversationSchema.index({ consultationId: 1 }, { sparse: true });
AIConversationSchema.index({ type: 1 });

export const AIConversation = model('AIConversation', AIConversationSchema);
```

---

#### 2.3.11 HealthScore Model

**Collection**: `health_scores` — NEW

```typescript
// apps/api/src/models/HealthScore.ts

const HealthScoreSchema = new Schema({
  userId:          { type: Schema.Types.ObjectId, ref: 'User', required: true },
  overallScore:    { type: Number, required: true, min: 0, max: 100 },
  physicalScore:   { type: Number, min: 0, max: 100 },
  mentalScore:     { type: Number, min: 0, max: 100 },
  emotionalScore:  { type: Number, min: 0, max: 100 },
  socialScore:     { type: Number, min: 0, max: 100 },
  lifestyleScore:  { type: Number, min: 0, max: 100 },

  // Score breakdown factors
  factors: [{
    name:   { type: String, required: true },
    score:  { type: Number, required: true, min: 0, max: 100 },
    weight: { type: Number, required: true, min: 0, max: 1 },
  }],

  // Trend tracking
  previousScore:   { type: Number, min: 0, max: 100 },
  trendDirection:  { type: String, enum: ['IMPROVING', 'STABLE', 'DECLINING'], default: 'STABLE' },
  calculatedAt:    { type: Date, default: Date.now },
}, {
  timestamps: true,
  collection: 'health_scores',
});

// Indexes
HealthScoreSchema.index({ userId: 1, calculatedAt: -1 });
HealthScoreSchema.index({ overallScore: -1 });

export const HealthScore = model('HealthScore', HealthScoreSchema);
```

---

#### 2.3.12 SymptomAssessment Model

**Collection**: `symptom_assessments` — NEW

```typescript
// apps/api/src/models/SymptomAssessment.ts

const SymptomItemSchema = new Schema({
  name:       { type: String, required: true },
  severity:   { type: String, enum: ['MILD', 'MODERATE', 'SEVERE'], required: true },
  duration:   { type: String, required: true }, // e.g. "3 days", "1 week"
  bodyPart:   { type: String },
  onsetDate:  { type: Date },
}, { _id: true });

const SymptomAssessmentSchema = new Schema({
  userId:     { type: Schema.Types.ObjectId, ref: 'User', required: true },
  consultationId: { type: Schema.Types.ObjectId, ref: 'Consultation' },

  symptoms:   [SymptomItemSchema],

  // AI-assessed results
  aiAssessment: {
    possibleConditions: [{ name: String, probability: Number }],
    severityLevel:      { type: String, enum: ['LOW', 'MODERATE', 'HIGH', 'CRITICAL'] },
    recommendation:     { type: String },
    suggestedSpecializations: [String],
    urgencyLevel:       { type: String, enum: ['LOW', 'MODERATE', 'HIGH', 'EMERGENCY'] },
  },

  // Patient context at assessment time
  patientContext: {
    age:           { type: Number },
    gender:        { type: String },
    existingConditions: [String],
    currentMedications: [String],
    knownAllergies:      [String],
  },

  status: { type: String, enum: ['DRAFT', 'COMPLETED', 'REVIEWED'], default: 'DRAFT' },
}, {
  timestamps: true,
  collection: 'symptom_assessments',
});

// Indexes
SymptomAssessmentSchema.index({ userId: 1, createdAt: -1 });
SymptomAssessmentSchema.index({ consultationId: 1 }, { sparse: true });
SymptomAssessmentSchema.index({ 'aiAssessment.severityLevel': 1 });
SymptomAssessmentSchema.index({ status: 1 });

export const SymptomAssessment = model('SymptomAssessment', SymptomAssessmentSchema);
```

---

#### 2.3.13 HappinessIndex Model

**Collection**: `happiness_indices` (evolved from `happiness_assessments`)

```typescript
// apps/api/src/models/HappinessIndex.ts

const HappinessIndexSchema = new Schema({
  userId:            { type: Schema.Types.ObjectId, ref: 'User', required: true },
  date:              { type: Date, required: true, default: Date.now },
  mood:              { type: Number, required: true, min: 1, max: 5 },
  energyLevel:       { type: Number, required: true, min: 1, max: 10 },
  sleepHours:        { type: Number, required: true, min: 0, max: 24 },
  sleepQuality:      { type: Number, required: true, min: 1, max: 10 },
  stressLevel:       { type: Number, required: true, min: 1, max: 10 },
  socialInteraction: { type: Number, required: true, min: 1, max: 10 },
  gratitudeNotes:    { type: String, maxlength: 500 },
  happinessScore:    { type: Number, required: true, min: 0, max: 100 },

  // NEW: trend data
  previousScore:     { type: Number, min: 0, max: 100 },
  trend:             { type: String, enum: ['IMPROVING', 'STABLE', 'DECLINING'] },
}, {
  timestamps: true,
  collection: 'happiness_indices',
});

// Indexes
HappinessIndexSchema.index({ userId: 1, date: -1 });
HappinessIndexSchema.index({ happinessScore: -1 });

export const HappinessIndex = model('HappinessIndex', HappinessIndexSchema);
```

---

#### 2.3.14 WellnessGoal Model

**Collection**: `wellness_goals`

```typescript
// apps/api/src/models/WellnessGoal.ts

const WellnessGoalSchema = new Schema({
  userId:      { type: Schema.Types.ObjectId, ref: 'User', required: true },
  type:        { type: String, enum: ['STEPS', 'WATER_INTAKE', 'SLEEP', 'EXERCISE',
                                      'WEIGHT', 'MEDITATION', 'CALORIES'],
               required: true },
  target:      { type: Number, required: true, min: 0 },
  current:     { type: Number, default: 0, min: 0 },
  unit:        { type: String, required: true, maxlength: 20 },
  startDate:   { type: Date, required: true },
  endDate:     { type: Date },
  isCompleted: { type: Boolean, default: false },

  // NEW: progress log
  progressLog: [{
    date:    { type: Date, required: true },
    value:   { type: Number, required: true },
    note:    { type: String },
  }],
}, {
  timestamps: true,
  collection: 'wellness_goals',
});

// Indexes
WellnessGoalSchema.index({ userId: 1, type: 1 });
WellnessGoalSchema.index({ userId: 1, isCompleted: 1 });
WellnessGoalSchema.index({ endDate: 1 }, { sparse: true });

export const WellnessGoal = model('WellnessGoal', WellnessGoalSchema);
```

---

#### 2.3.15 AyurvedaProfile Model

**Collection**: `ayurveda_profiles` — NEW

```typescript
// apps/api/src/models/AyurvedaProfile.ts

const AyurvedaProfileSchema = new Schema({
  userId:             { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },

  // Dosha assessment
  primaryDosha:       { type: String, enum: ['VATA', 'PITTA', 'KAPHA', 'TRIDOSHIC'], required: true },
  secondaryDosha:     { type: String, enum: ['VATA', 'PITTA', 'KAPHA'] },

  // Dosha scores (percentage distribution)
  doshaScores: {
    vata:  { type: Number, min: 0, max: 100 },
    pitta: { type: Number, min: 0, max: 100 },
    kapha: { type: Number, min: 0, max: 100 },
  },

  // Prakriti (natural constitution)
  prakriti: {
    bodyType:       { type: String, maxlength: 100 },
    skinType:       { type: String, maxlength: 50 },
    digestionType:  { type: String, maxlength: 50 },
    sleepPattern:   { type: String, maxlength: 50 },
    temperament:    { type: String, maxlength: 50 },
  },

  // Vikriti (current imbalance)
  vikriti: {
    imbalancedDosha: { type: String, enum: ['VATA', 'PITTA', 'KAPHA'] },
    symptoms:        [String],
    severity:        { type: String, enum: ['MILD', 'MODERATE', 'SEVERE'] },
  },

  // Ayurvedic recommendations
  recommendations: {
    diet:           [String],
    lifestyle:      [String],
    herbs:          [String],
    yogaPractices:  [String],
    exerciseTypes:  [String],
    seasonalAdvice: { type: String },
  },

  assessmentDate: { type: Date, default: Date.now },
  assessedBy:     { type: Schema.Types.ObjectId, ref: 'Doctor' }, // null if AI-assessed
}, {
  timestamps: true,
  collection: 'ayurveda_profiles',
});

// Indexes
AyurvedaProfileSchema.index({ userId: 1 }, { unique: true });
AyurvedaProfileSchema.index({ primaryDosha: 1 });

export const AyurvedaProfile = model('AyurvedaProfile', AyurvedaProfileSchema);
```

---

#### 2.3.16 LongevityProfile Model

**Collection**: `longevity_profiles` — NEW

```typescript
// apps/api/src/models/LongevityProfile.ts

const LongevityProfileSchema = new Schema({
  userId:              { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },

  // Estimated biological age vs chronological age
  chronologicalAge:    { type: Number, required: true, min: 0 },
  biologicalAge:       { type: Number, required: true, min: 0 },
  ageDelta:            { type: Number }, // biological - chronological (negative = aging slower)

  // Longevity score components
  longevityScore:      { type: Number, min: 0, max: 100 },
  components: {
    cardiovascular:    { type: Number, min: 0, max: 100 },
    metabolic:         { type: Number, min: 0, max: 100 },
    inflammatory:      { type: Number, min: 0, max: 100 },
    cognitive:         { type: Number, min: 0, max: 100 },
    immune:            { type: Number, min: 0, max: 100 },
    musculoskeletal:   { type: Number, min: 0, max: 100 },
    respiratory:       { type: Number, min: 0, max: 100 },
  },

  // Risk factors
  riskFactors: [{
    category:  { type: String, required: true },
    factor:    { type: String, required: true },
    severity:  { type: String, enum: ['LOW', 'MODERATE', 'HIGH', 'CRITICAL'] },
    modifiable: { type: Boolean, default: true },
  }],

  // Longevity interventions
  interventions: [{
    type:       { type: String, enum: ['DIET', 'EXERCISE', 'SUPPLEMENT', 'LIFESTYLE', 'MEDICAL'] },
    name:       { type: String, required: true },
    description: { type: String },
    priority:   { type: String, enum: ['HIGH', 'MEDIUM', 'LOW'] },
    status:     { type: String, enum: ['RECOMMENDED', 'IN_PROGRESS', 'COMPLETED'], default: 'RECOMMENDED' },
  }],

  // Biomarkers tracked
  biomarkers: [{
    name:      { type: String, required: true },
    value:     { type: Number },
    unit:      { type: String },
    optimalRange: { type: String },
    status:    { type: String, enum: ['OPTIMAL', 'SUBOPTIMAL', 'AT_RISK', 'CRITICAL'] },
    lastChecked: { type: Date },
  }],

  lastCalculated: { type: Date, default: Date.now },
}, {
  timestamps: true,
  collection: 'longevity_profiles',
});

// Indexes
LongevityProfileSchema.index({ userId: 1 }, { unique: true });
LongevityProfileSchema.index({ longevityScore: -1 });
LongevityProfileSchema.index({ biologicalAge: 1 });

export const LongevityProfile = model('LongevityProfile', LongevityProfileSchema);
```

---

#### 2.3.17 FitnessLog Model

**Collection**: `fitness_logs` — NEW

```typescript
// apps/api/src/models/FitnessLog.ts

const FitnessLogSchema = new Schema({
  userId:        { type: Schema.Types.ObjectId, ref: 'User', required: true },
  date:          { type: Date, required: true, default: Date.now },

  // Activity data
  steps:         { type: Number, default: 0, min: 0 },
  distance:      { type: Number, default: 0, min: 0 }, // km
  caloriesBurned: { type: Number, default: 0, min: 0 },
  activeMinutes: { type: Number, default: 0, min: 0 },

  // Exercise sessions
  exercises: [{
    type:        { type: String, required: true }, // e.g. "Running", "Yoga", "Weight Training"
    duration:    { type: Number, required: true, min: 0 }, // minutes
    intensity:   { type: String, enum: ['LOW', 'MODERATE', 'HIGH', 'VERY_HIGH'] },
    calories:    { type: Number, min: 0 },
    notes:       { type: String, maxlength: 200 },
  }],

  // Heart rate data
  heartRate: {
    resting:    { type: Number, min: 40, max: 200 },
    average:    { type: Number, min: 40, max: 200 },
    maximum:    { type: Number, min: 40, max: 220 },
  },

  // Sleep data
  sleep: {
    duration:   { type: Number, min: 0, max: 24 }, // hours
    quality:    { type: Number, min: 1, max: 10 },
    deepSleep:  { type: Number, min: 0, max: 24 },
    lightSleep: { type: Number, min: 0, max: 24 },
  },

  // Water intake
  waterIntake:  { type: Number, default: 0, min: 0 }, // liters

  // Source of data
  source:       { type: String, enum: ['MANUAL', 'APPLE_HEALTH', 'GOOGLE_FIT', 'FITBIT', 'GARMIN'],
                 default: 'MANUAL' },
}, {
  timestamps: true,
  collection: 'fitness_logs',
});

// Indexes
FitnessLogSchema.index({ userId: 1, date: -1 });
FitnessLogSchema.index({ userId: 1, date: 1 }); // range queries for weekly/monthly aggregates
FitnessLogSchema.index({ source: 1 });

export const FitnessLog = model('FitnessLog', FitnessLogSchema);
```

---

#### 2.3.18 DietPlan Model

**Collection**: `diet_plans` — NEW

```typescript
// apps/api/src/models/DietPlan.ts

const MealItemSchema = new Schema({
  name:         { type: String, required: true },
  quantity:     { type: String, required: true }, // e.g. "1 cup", "200g"
  calories:     { type: Number, min: 0 },
  protein:      { type: Number, min: 0 }, // grams
  carbs:        { type: Number, min: 0 },
  fats:         { type: Number, min: 0 },
  fiber:        { type: Number, min: 0 },
  notes:        { type: String, maxlength: 200 },
}, { _id: true });

const MealSchema = new Schema({
  type:         { type: String, enum: ['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK_1', 'SNACK_2',
                                       'PRE_WORKOUT', 'POST_WORKOUT'], required: true },
  time:         { type: String, match: /^\d{2}:\d{2}$/ },
  items:        [MealItemSchema],
  totalCalories: { type: Number, min: 0 },
}, { _id: true });

const DietPlanSchema = new Schema({
  userId:             { type: Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId:           { type: Schema.Types.ObjectId, ref: 'Doctor' }, // null if AI-generated
  title:              { type: String, required: true, maxlength: 100 },
  description:        { type: String, maxlength: 500 },

  // Plan metadata
  goal:               { type: String, enum: ['WEIGHT_LOSS', 'WEIGHT_GAIN', 'MAINTENANCE',
                                             'DIABETIC', 'HEART_HEALTHY', 'AYURVEDIC',
                                             'HIGH_PROTEIN', 'KETO', 'ANTI_INFLAMMATORY'],
                       required: true },
  duration:           { type: Number, min: 1 }, // days
  startDate:          { type: Date, required: true },
  endDate:            { type: Date },

  // Daily targets
  dailyTargets: {
    calories:    { type: Number, required: true, min: 0 },
    protein:     { type: Number, min: 0 },
    carbs:       { type: Number, min: 0 },
    fats:        { type: Number, min: 0 },
    fiber:       { type: Number, min: 0 },
    water:       { type: Number, min: 0 }, // liters
  },

  // Meals per day template
  meals:             [MealSchema],

  // Dietary restrictions
  restrictions: {
    allergies:       [String],
    avoidFoods:      [String],
    cuisinePreference: { type: String },
    vegetarian:      { type: Boolean },
    vegan:           { type: Boolean },
  },

  isActive:           { type: Boolean, default: true },
}, {
  timestamps: true,
  collection: 'diet_plans',
});

// Indexes
DietPlanSchema.index({ userId: 1, startDate: -1 });
DietPlanSchema.index({ userId: 1, isActive: 1 });
DietPlanSchema.index({ goal: 1 });

export const DietPlan = model('DietPlan', DietPlanSchema);
```

---

#### 2.3.19 MedicalRecord Model

**Collection**: `medical_records` — NEW

```typescript
// apps/api/src/models/MedicalRecord.ts

const MedicalRecordSchema = new Schema({
  userId:        { type: Schema.Types.ObjectId, ref: 'User', required: true },
  title:         { type: String, required: true, maxlength: 200 },
  type:          { type: String, enum: ['LAB_REPORT', 'IMAGING', 'DISCHARGE_SUMMARY',
                                       'VACCINATION', 'PROCEDURE', 'OTHER'],
                 required: true },
  date:          { type: Date, required: true },

  // File references
  files: [{
    url:          { type: String, required: true },
    fileName:     { type: String, required: true },
    fileType:     { type: String }, // pdf, jpg, png, dicom
    fileSize:     { type: Number },
    s3Key:        { type: String },
    uploadedAt:   { type: Date, default: Date.now },
  }],

  // AI-extracted data from reports
  extractedData: {
    summary:      { type: String },
    findings:     [String],
    values: [{
      parameter:  { type: String },
      value:      { type: String },
      unit:       { type: String },
      normalRange: { type: String },
      isAbnormal: { type: Boolean },
    }],
    aiConfidence: { type: Number, min: 0, max: 100 },
  },

  // Metadata
  facility:      { type: String, maxlength: 100 },
  doctorName:    { type: String, maxlength: 100 },
  tags:          { type: [String], default: [] },
  isSharedWithDoctor: { type: Boolean, default: false },
  sharedWith:    [{ type: Schema.Types.ObjectId, ref: 'Doctor' }],
}, {
  timestamps: true,
  collection: 'medical_records',
});

// Indexes
MedicalRecordSchema.index({ userId: 1, date: -1 });
MedicalRecordSchema.index({ userId: 1, type: 1 });
MedicalRecordSchema.index({ tags: 1 });
MedicalRecordSchema.index({ '$**': 'text' }); // Full-text search on title, findings

export const MedicalRecord = model('MedicalRecord', MedicalRecordSchema);
```

---

#### 2.3.20 AuditLog Model

**Collection**: `audit_logs`

```typescript
// apps/api/src/models/AuditLog.ts

const AuditLogSchema = new Schema({
  userId:     { type: Schema.Types.ObjectId, ref: 'User' },
  action:     { type: String, required: true, maxlength: 100 },
  resource:   { type: String, required: true, maxlength: 50 },
  resourceId: { type: String },
  details:    { type: Schema.Types.Mixed },
  ipAddress:  { type: String },
  userAgent:  { type: String },
  timestamp:  { type: Date, default: Date.now },
}, {
  timestamps: true,
  collection: 'audit_logs',
});

// Indexes
AuditLogSchema.index({ userId: 1, timestamp: -1 });
AuditLogSchema.index({ resource: 1, resourceId: 1 });
AuditLogSchema.index({ action: 1 });
AuditLogSchema.index({ timestamp: -1 });

// TTL: auto-delete audit logs older than 2 years (HIPAA minimum retention)
AuditLogSchema.index({ timestamp: 1 }, { expireAfterSeconds: 63072000 });

export const AuditLog = model('AuditLog', AuditLogSchema);
```

---

#### 2.3.21 OTPCode Model

**Collection**: `otp_codes`

```typescript
// apps/api/src/models/OTPCode.ts

const OTPCodeSchema = new Schema({
  userId:    { type: Schema.Types.ObjectId, ref: 'User', required: true },
  code:      { type: String, required: true, length: 6 },
  phone:     { type: String, required: true },
  expiresAt: { type: Date, required: true },
  isUsed:    { type: Boolean, default: false },
}, {
  timestamps: true,
  collection: 'otp_codes',
});

// Indexes
OTPCodeSchema.index({ phone: 1, code: 1 });
OTPCodeSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // Auto-delete expired OTPs

export const OTPCode = model('OTPCode', OTPCodeSchema);
```

---

#### 2.3.22 RefreshToken Model

**Collection**: `refresh_tokens`

```typescript
// apps/api/src/models/RefreshToken.ts

const RefreshTokenSchema = new Schema({
  userId:    { type: Schema.Types.ObjectId, ref: 'User', required: true },
  token:     { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true },
  isRevoked: { type: Boolean, default: false },
}, {
  timestamps: true,
  collection: 'refresh_tokens',
});

// Indexes
RefreshTokenSchema.index({ token: 1 }, { unique: true });
RefreshTokenSchema.index({ userId: 1 });
RefreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // Auto-delete expired tokens

export const RefreshToken = model('RefreshToken', RefreshTokenSchema);
```

---

### 2.4 Schema Relationship Map

```mermaid
erDiagram
    User ||--o| UserProfile : embeds
    User ||--o{ MedicalHistory : embeds
    User ||--o{ Allergy : embeds
    User ||--o{ Medication : embeds
    User ||--o| Doctor : has-one
    User ||--o{ Appointment : patient
    User ||--o{ Payment : owns
    User ||--o{ Notification : receives
    User ||--o{ AIConversation : owns
    User ||--o{ HappinessIndex : assesses
    User ||--o{ WellnessGoal : tracks
    User ||--o{ HealthScore : has
    User ||--o{ SymptomAssessment : creates
    User ||--o| AyurvedaProfile : has-one
    User ||--o| LongevityProfile : has-one
    User ||--o{ FitnessLog : logs
    User ||--o{ DietPlan : follows
    User ||--o{ MedicalRecord : owns
    User ||--o{ RefreshToken : has
    User ||--o{ OTPCode : receives

    Doctor ||--o| User : is-a
    Doctor ||--o{ DoctorSchedule : embeds
    Doctor ||--o{ Appointment : attends
    Doctor ||--o{ Prescription : writes
    Doctor ||--o{ DoctorReview : receives
    Doctor ||--o{ DietPlan : prescribes

    Appointment ||--o| Consultation : has-one
    Appointment ||--o| Payment : has-one

    Consultation ||--o| Prescription : produces
    Consultation ||--o{ AIMessage : embeds
    Consultation ||--o| SOAPNotes : embeds

    Prescription ||--o{ PrescriptionMedicine : embeds