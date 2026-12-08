# Mission100 — MongoDB + Mongoose Migration Plan

> **Version**: 1.0  
> **Date**: 2025-06-08  
> **Status**: Implemented (MongoDB + Mongoose active in `apps/api`)  
> **Scope**: Migrate from PostgreSQL + Prisma to MongoDB Atlas + Mongoose

---

## 1. Current State Analysis

### 1.1 What Exists Today

| Component | Status | Details |
|-----------|--------|---------|
| Prisma Schema | ✅ Complete | 20 models, 16 enums, [`schema.prisma`](apps/api/prisma/schema.prisma:1) |
| Database Config | ✅ PrismaClient singleton | [`config/index.ts`](apps/api/src/config/index.ts:1) imports `@prisma/client` |
| Controllers | ⚠️ Mixed | Auth is **mock**; Users, Doctors, Appointments, Consultations use **prisma** directly |
| Middleware | ✅ Working | [`auth.ts`](apps/api/src/middleware/auth.ts:1), [`audit.ts`](apps/api/src/middleware/audit.ts:1), [`rbac.ts`](apps/api/src/middleware/rbac.ts:1), [`error.ts`](apps/api/src/middleware/error.ts:1) |
| Seed Script | ✅ Complete | [`seed.ts`](apps/api/prisma/seed.ts:1) — 6 doctors, patients, appointments |
| Package deps | ✅ Has `@prisma/client` | [`package.json`](apps/api/package.json:1) — Prisma 6.2.0 |
| Mongoose Models | ❌ None | `apps/api/src/models/` directory does not exist yet |
| Service Layer | ❌ None | Controllers call `prisma.*` directly — no abstraction |

### 1.2 Key Architectural Shifts

```mermaid
graph LR
    subgraph Before - PostgreSQL + Prisma
        PClient[PrismaClient]
        PSchema[Prisma Schema - 20 tables]
        PInclude[prisma.findMany include: relations]
        PUUID[UUID string IDs]
        PTrans[Interactive Transactions]
    end

    subgraph After - MongoDB + Mongoose
        MConn[Mongoose Connection]
        MModels[22 Mongoose Models - embed + ref]
        MPopulate[Mongoose populate for refs]
        MObjId[ObjectId + string IDs]
        MDocTrans[Multi-doc transactions where needed]
    end

    PClient --> MConn
    PSchema --> MModels
    PInclude --> MPopulate
    PUUID --> MObjId
    PTrans --> MDocTrans
```

### 1.3 Embedding Strategy Impact on Queries

The biggest change is how data is accessed. In Prisma, **everything is a separate table** with `include` for joins. In Mongoose:

| Data | Prisma Approach | Mongoose Approach |
|------|----------------|-------------------|
| User + Profile | `prisma.user.findUnique({ include: { profile: true } })` | `User.findById(id)` — profile is **embedded** |
| User + MedicalHistory | `prisma.user.findUnique({ include: { medicalHistory: true } })` | `User.findById(id)` — medicalHistory is **embedded** |
| User + Allergies | `prisma.user.findUnique({ include: { allergies: true } })` | `User.findById(id)` — allergies is **embedded** |
| Doctor + Schedules | `prisma.doctor.findMany({ include: { schedules: true } })` | `Doctor.findById(id)` — schedules is **embedded** |
| Doctor + User Profile | `prisma.doctor.findMany({ include: { user: { include: { profile } } } })` | `Doctor.findById(id).populate('userId')` — **reference** |
| Appointment + Doctor + Patient | `include: { doctor, patient }` | `Appointment.findById(id).populate('doctorId patientId')` — **references** |
| Consultation + SOAP + AI | Separate columns for SOAP | `Consultation.findById(id)` — SOAP/AI **embedded** |
| Prescription + Medicines | ` medicines: Json` column | `Prescription.findById(id)` — medicines **embedded** |

---

## 2. Migration Phases — Detailed Breakdown

### Phase 1: Infrastructure Setup

**Goal**: Replace Prisma dependencies with Mongoose in the API package.

#### Files to Modify

1. **[`apps/api/package.json`](apps/api/package.json:1)** — Dependency changes:
   - **Remove**: `@prisma/client`, `prisma` (devDep)
   - **Add**: `mongoose`, `@types/mongoose` is included in mongoose v8+
   - **Remove**: `prisma.seed` script section
   - **Add**: `seed` script pointing to new Mongoose seed file
   
2. **[`apps/api/src/config/index.ts`](apps/api/src/config/index.ts:1)** — Replace PrismaClient:
   - Remove `import { PrismaClient } from '@prisma/client'`
   - Remove `PrismaClient` singleton
   - Add `MONGODB_URI` env variable
   - Export mongoose connection instead of prisma
   
3. **[`apps/api/src/config/database.ts`](apps/api/src/config/database.ts)** — **NEW FILE**:
   - Mongoose connection singleton with retry logic
   - Connection event handlers for error/disconnect
   - Atlas-specific SSL/TLS options
   
4. **[`.env.example`](.env.example:1)** — Replace `DATABASE_URL` with `MONGODB_URI`
   - `MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/mission100?retryWrites=true&w=majority`

5. **[`apps/api/src/server.ts`](apps/api/src/server.ts:1)** — Replace `prisma.$disconnect` with `mongoose.disconnect`

#### Dependency Comparison

```
REMOVED:
  "@prisma/client": "^6.2.0"
  "prisma": "^6.2.0"  (devDep)

ADDED:
  "mongoose": "^8.9.0"
```

---

### Phase 2: Create All 22 Mongoose Models

**Goal**: Implement every Mongoose model defined in [`ARCHITECTURE.md`](ARCHITECTURE.md:195) section 2.3.

#### Directory Structure

```
apps/api/src/models/
├── index.ts              → Central export of all models
├── User.ts               → User + UserProfile + MedicalHistoryItem + AllergyItem + MedicationItem
├── Doctor.ts             → Doctor + DoctorSchedule
├── DoctorReview.ts       → DoctorReview
├── Appointment.ts        → Appointment
├── Consultation.ts       → Consultation + AISummary + SOAPNotes + AIMessage
├── Prescription.ts       → Prescription + PrescriptionMedicine
├── Payment.ts            → Payment
├── Notification.ts       → Notification
├── HealthContent.ts      → HealthContent
├── AIConversation.ts     → AIConversation + AIMessage + AISummary sub-docs
├── HealthScore.ts        → HealthScore (NEW)
├── SymptomAssessment.ts  → SymptomAssessment (NEW)
├── HappinessIndex.ts     → HappinessIndex (evolved from HappinessAssessment)
├── WellnessGoal.ts       → WellnessGoal + progressLog
├── AyurvedaProfile.ts    → AyurvedaProfile (NEW)
├── LongevityProfile.ts   → LongevityProfile (NEW)
├── FitnessLog.ts         → FitnessLog (NEW)
├── DietPlan.ts           → DietPlan + Meal + MealItem (NEW)
├── MedicalRecord.ts      → MedicalRecord (NEW)
├── AuditLog.ts           → AuditLog
├── OTPCode.ts            → OTPCode
├── RefreshToken.ts       → RefreshToken
```

#### Models: Existing vs New

| Model | Prisma Source | Mongoose Target | Change Type |
|-------|--------------|-----------------|-------------|
| User | `User` model | `User` with embedded profile/medical/allergy/meds | **Structural change** |
| UserProfile | Separate `UserProfile` table | **Embedded** in User as sub-doc | **Merged** |
| MedicalHistory | Separate `MedicalHistory` table | **Embedded** in User as array | **Merged** |
| Allergy | Separate `Allergy` table | **Embedded** in User as array | **Merged** |
| Medication | Separate `Medication` table | **Embedded** in User as array | **Merged** |
| Doctor | `Doctor` model | `Doctor` with embedded schedules | **Structural change** |
| DoctorSchedule | Separate `DoctorSchedule` table | **Embedded** in Doctor as array | **Merged** |
| DoctorReview | `DoctorReview` model | Same structure | **Simple** |
| Appointment | `Appointment` model | Same structure, refs use ObjectId | **ID change** |
| Consultation | `Consultation` model | Embedded SOAP + AI summary | **Structural change** |
| Prescription | `Prescription` model | Embedded medicines array | **Structural change** |
| Payment | `Payment` model | Same structure | **Simple** |
| Notification | `Notification` model | Same structure | **Simple** |
| HealthContent | `HealthContent` model | Same structure | **Simple** |
| AIConversation | `AIConversation` model | Embedded messages + summary | **Structural change** |
| HappinessAssessment | `HappinessAssessment` model | Renamed to `HappinessIndex` + trend | **Evolved** |
| WellnessGoal | `WellnessGoal` model | Added progressLog | **Evolved** |
| AuditLog | `AuditLog` model | Same structure | **Simple** |
| OTPCode | `OTPCode` model | Same structure | **Simple** |
| RefreshToken | `RefreshToken` model | Same structure | **Simple** |
| HealthScore | ❌ No Prisma model | **NEW** | Brand new |
| SymptomAssessment | ❌ No Prisma model | **NEW** | Brand new |
| AyurvedaProfile | ❌ No Prisma model | **NEW** | Brand new |
| LongevityProfile | ❌ No Prisma model | **NEW** | Brand new |
| FitnessLog | ❌ No Prisma model | **NEW** | Brand new |
| DietPlan | ❌ No Prisma model | **NEW** | Brand new |
| MedicalRecord | ❌ No Prisma model | **NEW** | Brand new |

---

### Phase 3: MongoDB Connection Utility

**Goal**: Create a robust Mongoose connection module replacing the PrismaClient singleton.

#### New File: `apps/api/src/config/database.ts`

Key design decisions:
- **Singleton pattern** — same as Prisma, cached in `global` for dev hot-reload
- **Retry logic** — Atlas connections can fail on startup; retry 3 times with delay
- **Connection pooling** — configure `maxPoolSize` for Atlas cluster
- **Event handlers** — log `connected`, `disconnected`, `error` events
- **Graceful shutdown** — export `closeConnection()` for server shutdown

#### Integration Points

```mermaid
graph TB
    Server[server.ts] --> Database[config/database.ts]
    Database --> Atlas[MongoDB Atlas Cluster]
    Config[config/index.ts] --> Database
    App[app.ts] --> Config
    Controllers --> Models[Mongoose Models]
    Models --> Database
```

---

### Phase 4: Service Layer Creation

**Goal**: Introduce a service layer between controllers and Mongoose models. This is critical because controllers currently call `prisma.*` directly, and the query patterns differ fundamentally between Prisma and Mongoose.

#### Why a Service Layer?

1. **Encapsulation** — Controllers should not know about Mongoose query details
2. **Testability** — Services can be unit-tested without DB via mocking
3. **Migration safety** — If we need to switch ODM again, only services change
4. **Complex queries** — Mongoose population + aggregation pipelines are complex; better isolated

#### Directory Structure

```
apps/api/src/services/
├── auth.service.ts          → register, login, OTP, Google OAuth, refresh tokens
├── user.service.ts          → profile CRUD, medical history, allergies, medications
├── doctor.service.ts        → search, schedule management, reviews, dashboard
├── appointment.service.ts   → booking, availability, status updates
├── consultation.service.ts  → start/end, SOAP notes, video room management
├── prescription.service.ts  → CRUD, PDF generation
├── payment.service.ts       → Razorpay integration, refund handling
├── notification.service.ts  → CRUD, push/email/SMS dispatch
├── ai.service.ts            → AI conversations, symptom checker
├── health.service.ts        → HealthScore, HappinessIndex, WellnessGoals
├── content.service.ts       → HealthContent CRUD, publishing
├── fitness.service.ts       → FitnessLog CRUD, aggregation
├── diet.service.ts          → DietPlan CRUD
├── medical-record.service.ts → MedicalRecord CRUD, AI extraction
├── ayurveda.service.ts      → AyurvedaProfile assessment
├── longevity.service.ts     → LongevityProfile calculation
├── symptom.service.ts       → SymptomAssessment + AI analysis
```

#### Key Query Translation Examples

**User Profile (embedded sub-doc)**:
```typescript
// BEFORE: Prisma — separate tables with include
const user = await prisma.user.findUnique({
  where: { id },
  include: { profile: true, medicalHistory: true, allergies: true, medications: { where: { isActive: true } } },
});

// AFTER: Mongoose — everything embedded in one document
const user = await User.findById(id).select('-passwordHash');
// profile, medicalHistory, allergies, medications are already in the document!
// For medications filtering: user.medications.filter(m => m.isActive)
```

**Doctor Search (reference + populate)**:
```typescript
// BEFORE: Prisma — nested include
const doctors = await prisma.doctor.findMany({
  where: { isVerified: true, specialization: { contains: search } },
  include: { user: { include: { profile: true } }, schedules: { where: { isActive: true } } },
});

// AFTER: Mongoose — populate reference + embedded schedules
const doctors = await Doctor.find({ isVerified: true, specialization: new RegExp(search, 'i') })
  .populate('userId', 'profile.firstName profile.lastName profile.avatarUrl')
  .lean();
// schedules are already embedded — no separate query needed!
```

**Appointment with Doctor + Patient (references)**:
```typescript
// BEFORE: Prisma
const appointment = await prisma.appointment.findUnique({
  where: { id },
  include: { doctor: { include: { user: { include: { profile } } } }, patient: { include: { profile, medicalHistory, allergies } } },
});

// AFTER: Mongoose
const appointment = await Appointment.findById(id)
  .populate('doctorId')          // Doctor doc (schedules embedded)
  .populate({                     // Nested populate for Doctor -> User
    path: 'doctorId',
    populate: { path: 'userId', select: 'profile' }
  })
  .populate('patientId', 'profile medicalHistory allergies')  // User doc (embedded)
  .lean();
```

---

### Phase 5: Refactor Controllers

**Goal**: Replace all `prisma.*` calls in controllers with service layer calls.

#### Controller Changes Summary

| Controller | Current | Target | Complexity |
|-----------|---------|--------|------------|
| [`auth.controller.ts`](apps/api/src/modules/auth/auth.controller.ts:1) | Mock data | Real Mongoose operations via `auth.service` | **Medium** — need real registration/login now |
| [`user.controller.ts`](apps/api/src/modules/users/user.controller.ts:1) | `prisma.user.*`, `prisma.userProfile.*`, `prisma.medicalHistory.*` | `UserService.*` — embedded sub-docs | **High** — biggest structural change |
| [`doctor.controller.ts`](apps/api/src/modules/doctors/doctor.controller.ts:1) | `prisma.doctor.*`, `prisma.doctorSchedule.*`, `prisma.doctorReview.*` | `DoctorService.*` — embedded schedules | **High** — search + populate changes |
| [`appointment.controller.ts`](apps/api/src/modules/appointments/appointment.controller.ts:1) | `prisma.appointment.*` | `AppointmentService.*` | **Medium** |
| [`consultation.controller.ts`](apps/api/src/modules/consultations/consultation.controller.ts:1) | `prisma.consultation.*` | `ConsultationService.*` | **Medium** — embedded SOAP/AI |

#### Auth Controller — Special Case

The auth controller is currently **entirely mock** (no real DB calls). This needs to become real:

```typescript
// CURRENT: Mock
export async function register(req, res, next) {
  const user = { id: uuid(), email, role: userRole, profile: { firstName, lastName } };
  // No DB call!
}

// TARGET: Real Mongoose via service
export async function register(req, res, next) {
  const { user, accessToken, refreshToken } = await AuthService.register(req.body);
  res.status(201).json({ success: true, data: { user, accessToken, refreshToken } });
}
```

---

### Phase 6: Update Middleware

**Goal**: Remove all Prisma dependencies from middleware files.

#### Middleware Changes

| File | Current Prisma Usage | Mongoose Replacement |
|------|---------------------|---------------------|
| [`auth.ts`](apps/api/src/middleware/auth.ts:1) | Imports `prisma` from config — user lookup **bypassed** | Use `User.findById()` to verify user exists and is active |
| [`audit.ts`](apps/api/src/middleware/audit.ts:1) | `prisma.auditLog.create()` | Use `AuditLog.create()` Mongoose model |
| [`error.ts`](apps/api/src/middleware/error.ts:1) | Prisma error code handling (P2002, P2025) | MongoDB duplicate key error (code 11000), validation errors |
| [`validate.ts`](apps/api/src/middleware/validate.ts:1) | No Prisma usage | No changes needed |
| [`rbac.ts`](apps/api/src/middleware/rbac.ts:1) | No Prisma usage | No changes needed |

#### Error Handling Translation

```typescript
// BEFORE: Prisma-specific errors
if (err.name === 'PrismaClientKnownRequestError') {
  if (prismaError.code === 'P2002') {  // Unique constraint violation
    res.status(409).json(...)
  }
  if (prismaError.code === 'P2025') {  // Record not found
    res.status(404).json(...)
  }
}

// AFTER: MongoDB-specific errors
if (err.name === 'MongoError' || err.name === 'MongoServerError') {
  if (err.code === 11000) {  // Duplicate key
    res.status(409).json(...)
  }
}
if (err.name === 'ValidationError') {  // Mongoose validation
  res.status(400).json({ error: err.message })
}
if (err.name === 'CastError') {  // Invalid ObjectId
  res.status(400).json({ error: 'Invalid ID format' })
}
```

---

### Phase 7: Update Server Entry Point

**Goal**: Replace Prisma disconnect with Mongoose disconnect in graceful shutdown.

#### [`server.ts`](apps/api/src/server.ts:1) Changes

```typescript
// BEFORE
import { env, prisma } from './config';
await prisma.$disconnect();

// AFTER
import { env } from './config';
import { closeConnection } from './config/database';
await closeConnection();
```

---

### Phase 8: Convert Seed Script

**Goal**: Rewrite the Prisma seed script using Mongoose models.

#### [`apps/api/prisma/seed.ts`](apps/api/prisma/seed.ts:1) → [`apps/api/src/seed.ts`](apps/api/src/seed.ts) (new location)

Key changes:
- Replace `PrismaClient` with Mongoose model imports
- Use `Model.create()` and `Model.insertMany()` instead of `prisma.*.upsert()`
- Handle embedded sub-documents (profile inside User, schedules inside Doctor)
- Use ObjectId references instead of UUID strings
- Ensure Mongoose connection is established before seeding

#### Seed Data Structure Change

```typescript
// BEFORE: Prisma — separate creates for User, UserProfile, Doctor, DoctorSchedule
const admin = await prisma.user.upsert({ ... });
await prisma.userProfile.create({ data: { userId: admin.id, ... } });

// AFTER: Mongoose — single create with embedded profile
const admin = await User.create({
  email: 'admin@mission100.health',
  passwordHash,
  role: 'SUPER_ADMIN',
  isActive: true,
  isVerified: true,
  profile: { firstName: 'Super', lastName: 'Admin' },  // Embedded!
});
```

---

### Phase 9: Update Environment Configuration

**Goal**: Replace PostgreSQL connection string with MongoDB Atlas URI.

#### [`.env.example`](.env.example:1) Changes

```diff
- # ─── Database (PostgreSQL) ───
- DATABASE_URL=postgresql://postgres:password@localhost:5432/mission100?schema=public

+ # ─── Database (MongoDB Atlas) ───
+ MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/mission100?retryWrites=true&w=majority
```

#### [`apps/api/src/config/index.ts`](apps/api/src/config/index.ts:1) Changes

```diff
- import { PrismaClient } from '@prisma/client';
+ // No Prisma import

  export const env = {
    ...
-   // No DATABASE_URL needed
+   mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/mission100',
    ...
  };

- // ─── Prisma Client (Singleton) ───
- const globalForPrisma = global as unknown as { prisma: PrismaClient };
- export const prisma = globalForPrisma.prisma || new PrismaClient(...);
- if (env.nodeEnv !== 'production') { globalForPrisma.prisma = prisma; }
- export default prisma;
+ // Prisma removed — Mongoose connection handled in config/database.ts
```

---

### Phase 10: New Feature Routes & Controllers

**Goal**: Create route and controller files for the 7 NEW models that have no Prisma equivalent.

#### New Module Structure

```
apps/api/src/modules/
├── health/               → EXISTS but needs expansion
│   ├── health.routes.ts  → Add health-score, happiness, wellness endpoints
│   ├── health.controller.ts → NEW
│   └── symptom/
│       ├── symptom.routes.ts    → NEW
│       ├── symptom.controller.ts → NEW
├── fitness/
│   ├── fitness.routes.ts        → NEW
│   ├── fitness.controller.ts    → NEW
├── diet/
│   ├── diet.routes.ts           → NEW
│   ├── diet.controller.ts       → NEW
├── medical-records/
│   ├── medical-record.routes.ts  → NEW
│   ├── medical-record.controller.ts → NEW
├── ayurveda/
│   ├── ayurveda.routes.ts        → NEW
│   ├── ayurveda.controller.ts    → NEW
├── longevity/
│   ├── longevity.routes.ts       → NEW
│   ├── longevity.controller.ts   → NEW
```

#### New API Routes to Register in [`app.ts`](apps/api/src/app.ts:1)

```typescript
// ADD to app.ts route registrations:
app.use('/api/health-score', healthScoreRoutes);
app.use('/api/symptoms', symptomRoutes);
app.use('/api/fitness', fitnessRoutes);
app.use('/api/diet', dietRoutes);
app.use('/api/medical-records', medicalRecordRoutes);
app.use('/api/ayurveda', ayurvedaRoutes);
app.use('/api/longevity', longevityRoutes);
```

---

### Phase 11: Update Shared Packages

**Goal**: Update `@mission100/types` to reflect MongoDB ObjectId types and new model interfaces.

#### [`packages/types/src/index.ts`](packages/types/src/index.ts:1) Changes

1. **Replace UUID string IDs with ObjectId-compatible types**:
   ```typescript
   // Add ObjectId type utility
   import { Types } from 'mongoose';
   export type ObjectId = Types.ObjectId | string;
   ```

2. **Update all model interfaces** to use embedded structures:
   ```typescript
   // BEFORE: Separate interfaces for UserProfile, MedicalHistory, Allergy, Medication
   // AFTER: Embedded in User interface
   export interface IUser {
     _id: ObjectId;
     email: string;
     phone?: string;
     passwordHash?: string;
     role: UserRole;
     isActive: boolean;
     isVerified: boolean;
     profile?: IUserProfile;      // Embedded
     medicalHistory?: IMedicalHistoryItem[];  // Embedded array
     allergies?: IAllergyItem[];              // Embedded array
     medications?: IMedicationItem[];         // Embedded array
   }
   ```

3. **Add interfaces for 7 NEW models**:
   - `IHealthScore`, `ISymptomAssessment`, `IAyurvedaProfile`
   - `ILongevityProfile`, `IFitnessLog`, `IDietPlan`, `IMedicalRecord`

#### [`packages/validation/src/index.ts`](packages/validation/src/index.ts:1) Changes

- Add Zod schemas for new models
- Update existing schemas to handle embedded sub-document creation
- Add ObjectId validation utility

---

### Phase 12: Cleanup — Remove Prisma

**Goal**: Remove all Prisma-related files and references.

#### Files to Delete

| File | Reason |
|------|--------|
| `apps/api/prisma/schema.prisma` | No longer needed |
| `apps/api/prisma/seed.ts` | Replaced by `apps/api/src/seed.ts` |
| `apps/api/prisma/` directory | Entire directory removed |

#### References to Remove

- All `import { prisma } from '../../config'` across controllers and middleware
- All `import { PrismaClient } from '@prisma/client'`
- `prisma` devDependency and `@prisma/client` dependency from [`package.json`](apps/api/package.json:1)
- `prisma.seed` script from [`package.json`](apps/api/package.json:46)
- `DATABASE_URL` from `.env` files
- Prisma error handling from [`error.ts`](apps/api/src/middleware/error.ts:1)

---

### Phase 13: Testing & Verification

**Goal**: Ensure all endpoints work correctly with MongoDB Atlas.

#### Test Checklist

1. **Auth flows**: Register → Login → GetMe → RefreshToken → Logout
2. **User profile**: GetProfile → UpdateProfile → MedicalHistory CRUD → Allergy CRUD → Medication CRUD
3. **Doctor search**: Search with filters → GetById → AvailableSlots → Reviews → Dashboard
4. **Appointment flow**: Book → GetMyAppointments → GetById → UpdateStatus → Cancel
5. **Consultation flow**: Start → AddSOAPNotes → End → GetPrescription
6. **Payment flow**: CreateOrder → VerifyPayment → GetPaymentHistory
7. **Notification**: GetNotifications → MarkRead → GetUnreadCount
8. **AI Chat**: CreateConversation → SendMessage → GetSummary
9. **New features**: HealthScore → SymptomAssessment → AyurvedaProfile → LongevityProfile → FitnessLog → DietPlan → MedicalRecord
10. **Edge cases**: Duplicate email → Invalid ObjectId → Missing required fields → Concurrent bookings

---

## 3. Execution Order & Dependencies

```mermaid
graph TD
    P1[Phase 1: Infrastructure Setup] --> P2[Phase 2: Mongoose Models]
    P2 --> P3[Phase 3: MongoDB Connection]
    P3 --> P4[Phase 4: Service Layer]
    P4 --> P5[Phase 5: Refactor Controllers]
    P3 --> P6[Phase 6: Update Middleware]
    P5 --> P7[Phase 7: Update Server.ts]
    P3 --> P8[Phase 8: Seed Script]
    P1 --> P9[Phase 9: Update .env]
    P5 --> P10[Phase 10: New Feature Routes]
    P2 --> P11[Phase 11: Update Shared Packages]
    P7 --> P12[Phase 12: Cleanup Prisma]
    P6 --> P12
    P12 --> P13[Phase 13: Testing]
    P10 --> P13
```

**Recommended execution order**:
1. **Phase 1** + **Phase 9** together — infra + env setup
2. **Phase 2** — create all models (can be done in parallel sub-tasks)
3. **Phase 3** — connection utility
4. **Phase 11** — update shared types (needed before services)
5. **Phase 4** — service layer (depends on models + types)
6. **Phase 5** + **Phase 6** together — controllers + middleware refactor
7. **Phase 7** — server.ts update
8. **Phase 8** — seed script
9. **Phase 10** — new feature routes
10. **Phase 12** — cleanup (after everything works)
11. **Phase 13** — testing

---

## 4. Risk Mitigation

### 4.1 Data Integrity Risks

| Risk | Mitigation |
|------|-----------|
| Embedded sub-documents grow unbounded (e.g., medicalHistory array) | Mongoose default max array size is fine; add application-level limits if needed |
| MongoDB 16MB document limit for User with embedded data | Monitor document sizes; move to referencing if arrays exceed ~1000 items |
| Atomicity across collections (appointment + consultation create) | Use MongoDB multi-document transactions for critical cross-collection operations |
| ObjectId vs UUID compatibility in client apps | Client apps use string IDs — ObjectId serializes to string in JSON automatically |

### 4.2 Performance Risks

| Risk | Mitigation |
|------|-----------|
| N+1 populate queries in doctor search | Use `.lean()` + selective population; consider aggregation pipelines for complex search |
| Missing indexes on frequently queried fields | All indexes defined in ARCHITECTURE.md — create them via Mongoose schema index definitions |
| Atlas connection latency from India | Use `ap-south-1` region Atlas cluster; configure `maxPoolSize` and `minPoolSize` |

### 4.3 Migration Risks

| Risk | Mitigation |
|------|-----------|
| Breaking existing client apps | Keep API response shapes identical — Mongoose `.lean()` + `.toJSON()` transforms |
| Prisma seed data incompatible with Mongoose | Rewrite seed script entirely for Mongoose embedded structures |
| Existing PostgreSQL data needs migration | Use `mongoexport`/`mongoimport` or write a one-time migration script if production data exists |

---

## 5. Key Design Decisions

### 5.1 ID Strategy: ObjectId vs UUID

**Decision**: Use MongoDB native `ObjectId` for all document `_id` fields.

**Rationale**:
- ObjectId is auto-generated by MongoDB — no need for UUID library
- ObjectId serializes to string in JSON responses — compatible with existing client apps
- ObjectId contains timestamp — useful for sorting by creation time without explicit field
- References use `Schema.Types.ObjectId` — Mongoose populate works natively

**Impact on client apps**: None — ObjectId becomes a 24-char hex string in JSON, which is still a valid string ID.

### 5.2 Service Layer Pattern

**Decision**: Introduce a service layer between controllers and models.

**Rationale**:
- Current controllers are tightly coupled to Prisma query syntax
- Mongoose queries differ fundamentally — better isolated in services
- Services provide a clean API that controllers can call without knowing DB details
- Easier to unit-test services independently

### 5.3 Lean Queries Default

**Decision**: Use `.lean()` on all read queries by default.

**Rationale**:
- Returns plain JS objects instead of Mongoose documents — 50% faster
- Reduces memory overhead
- Controllers don't need Mongoose document methods (`.save()`, `.remove()`)
- Write operations use `.findById()` without `.lean()` when needed

### 5.4 Soft Deletes via `isActive`

**Decision**: Continue using `isActive` flags instead of hard deletes, as defined in architecture.

**Rationale**:
- HIPAA compliance requires audit trail — hard deletes lose history
- Mongoose doesn't have native soft delete plugin — custom middleware or query filters
- Add a global query helper `User.find().active()` via schema query helpers

---

## 6. Summary of All Files to Create/Modify/Delete

### New Files (27)

| File | Purpose |
|------|---------|
| `apps/api/src/config/database.ts` | Mongoose connection singleton |
| `apps/api/src/models/index.ts` | Central model exports |
| `apps/api/src/models/User.ts` | User + sub-schemas |
| `apps/api/src/models/Doctor.ts` | Doctor + schedule sub-schema |
| `apps/api/src/models/DoctorReview.ts` | Doctor reviews |
| `apps/api/src/models/Appointment.ts` | Appointments |
| `apps/api/src/models/Consultation.ts` | Consultations + SOAP/AI |
| `apps/api/src/models/Prescription.ts` | Prescriptions + medicines |
| `apps/api/src/models/Payment.ts` | Payments |
| `apps/api/src/models/Notification.ts` | Notifications |
| `apps/api/src/models/HealthContent.ts` | Health content |
| `apps/api/src/models/AIConversation.ts` | AI conversations |
| `apps/api/src/models/HealthScore.ts` | Health scores (NEW) |
| `apps/api/src/models/SymptomAssessment.ts` | Symptom assessments (NEW) |
| `apps/api/src/models/HappinessIndex.ts` | Happiness indices |
| `apps/api/src/models/WellnessGoal.ts` | Wellness goals |
| `apps/api/src/models/AyurvedaProfile.ts` | Ayurveda profiles (NEW) |
| `apps/api/src/models/LongevityProfile.ts` | Longevity profiles (NEW) |
| `apps/api/src/models/FitnessLog.ts` | Fitness logs (NEW) |
| `apps/api/src/models/DietPlan.ts` | Diet plans (NEW) |
| `apps/api/src/models/MedicalRecord.ts` | Medical records (NEW) |
| `apps/api/src/models/AuditLog.ts` | Audit logs |
| `apps/api/src/models/OTPCode.ts` | OTP codes |
| `apps/api/src/models/RefreshToken.ts` | Refresh tokens |
| `apps/api/src/seed.ts` | Mongoose seed script |
| `apps/api/src/services/*.service.ts` | 17 service files |
| New module route/controller files | 7 new feature modules |

### Modified Files (9)

| File | Change |
|------|--------|
| `apps/api/package.json` | Remove Prisma deps, add mongoose, update scripts |
| `apps/api/src/config/index.ts` | Remove PrismaClient, add MONGODB_URI |
| `apps/api/src/server.ts` | Replace prisma.$disconnect with mongoose.disconnect |
| `apps/api/src/app.ts` | Register new feature routes |
| `apps/api/src/middleware/auth.ts` | Replace prisma user lookup with Mongoose |
| `apps/api/src/middleware/audit.ts` | Replace prisma.auditLog with Mongoose model |
| `apps/api/src/middleware/error.ts` | Replace Prisma error codes with MongoDB errors |
| `.env.example` | Replace DATABASE_URL with MONGODB_URI |
| `packages/types/src/index.ts` | Add new interfaces, update ID types |

### Deleted Files/Directories (1)

| File/Dir | Reason |
|----------|--------|
| `apps/api/prisma/` | Entire directory — schema.prisma + seed.ts no longer needed |

### Refactored Files (5 controllers)

| File | Change |
|------|--------|
| `apps/api/src/modules/auth/auth.controller.ts` | From mock to real Mongoose via service |
| `apps/api/src/modules/users/user.controller.ts` | Replace all prisma calls |
| `apps/api/src/modules/doctors/doctor.controller.ts` | Replace all prisma calls |
| `apps/api/src/modules/appointments/appointment.controller.ts` | Replace all prisma calls |
| `apps/api/src/modules/consultations/consultation.controller.ts` | Replace all prisma calls |