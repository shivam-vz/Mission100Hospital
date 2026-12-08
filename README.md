# Mission100 — AI-Powered Preventive Healthcare Platform

Mission100 is a monorepo healthcare platform combining a patient Flutter mobile app, patient/doctor/admin React web portals, an Express + TypeScript backend API backed by MongoDB/Mongoose, and shared TypeScript packages managed with `pnpm` and Turborepo.

## Monorepo Structure

```text
.
├── apps/
│   ├── api/        # Express.js + TypeScript + Mongoose REST API (port 4000)
│   ├── mobile/     # Flutter mobile application (v2.1.0+11)
│   ├── web/        # React 19 + Vite patient web app (port 5173)
│   ├── doctor/     # React 19 + Vite doctor portal (port 5174)
│   └── admin/      # React 19 + Vite admin dashboard (port 5175)
├── packages/
│   ├── config/     # Shared TypeScript base configuration
│   ├── types/      # Shared TypeScript interfaces and enums
│   ├── utils/      # Shared utility helpers
│   └── validation/ # Shared Zod validation schemas
├── docs/           # Feature and integration documentation
├── plans/          # Architecture and migration plans
├── ARCHITECTURE.md # System architecture design document
├── render.yaml     # Render static site deployment config for admin panel
└── turbo.json      # Turborepo task pipeline
```

## Tech Stack

- **Backend (`@mission100/api`):** Node.js (>=20), Express 4, TypeScript, Mongoose (MongoDB), JWT auth + `bcryptjs`, `express-rate-limit`, `helmet`, `winston`, Gemini (`@google/genai`), Razorpay, Firebase Admin (`firebase-admin` v13), Nodemailer, PDFKit, Multer, Zod
- **Web Apps (`@mission100/web`, `@mission100/doctor`, `@mission100/admin`):** React 19, React Router 7, Vite 6, TypeScript, Zoom Meeting SDK (`@zoom/meetingsdk` on web & doctor)
- **Mobile App (`apps/mobile`):** Flutter / Dart SDK `^3.12.0` (Android, iOS, Web, Desktop targets)
- **Monorepo Tooling:** `pnpm@9.15.0`, Turborepo (`turbo`)

## Prerequisites

- **Node.js** `>=20.0.0`
- **pnpm** `>=9.0.0`
- **MongoDB** (local or MongoDB Atlas)
- **Flutter SDK** (for `apps/mobile`)

## Getting Started

1. **Install JavaScript/TypeScript workspace dependencies:**
   ```bash
   pnpm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` (and configure `apps/api/.env` if running API standalone) with your own credentials:
   ```bash
   cp .env.example .env
   ```
   > Never commit real `.env` files or secrets to Git. See [`.env.example`](.env.example) for required variables (`MONGODB_URI`, `JWT_*`, `RAZORPAY_*`, `OPENAI_API_KEY`, `GEMINI_API_KEY`, `DAILY_*`, `ZOOM_*`, `FIREBASE_*`, `AWS_*`, `TWILIO_*`, `SMTP_*`, `ENCRYPTION_KEY`).

3. **Run development servers:**
   ```bash
   # Run all Turborepo dev tasks
   pnpm dev

   # Or start individual workspaces
   pnpm dev:api
   pnpm dev:web
   pnpm dev:doctor
   pnpm dev:admin
   ```

4. **Run the Flutter mobile app:**
   ```bash
   cd apps/mobile
   flutter pub get
   flutter run
   ```

## Workspace Scripts

From the repository root:

- `pnpm dev` — Run dev servers via Turborepo
- `pnpm build` — Build all JS/TS packages and apps
- `pnpm type-check` — Run TypeScript type checking across workspaces
- `pnpm lint` — Run workspace lint checks
- `pnpm test` — Run Turborepo test pipeline
- `pnpm build:api` / `pnpm start:api` — Build and start `@mission100/api`
- `pnpm seed:api` — Seed database using `apps/api/src/seed.ts`

## API Modules (`apps/api`)

Mounted routes in [`apps/api/src/app.ts`](apps/api/src/app.ts):

- `GET /health` — Service health & uptime probe
- `/api/auth` — Authentication, OTP, and token management
- `/api/users` — Patient/user profiles
- `/api/doctors` — Doctor profiles and search
- `/api/appointments` — Appointment booking and management
- `/api/consultations` — Consultation records
- `/api/prescriptions` — Digital prescriptions & PDF generation
- `/api/payments` — Razorpay orders, verification, and subscription payments
- `/api/notifications` — Push & in-app notifications
- `/api/ai` — AI assistant & symptom assessment
- `/api/health` — Health scores, checkups, and medical tracking
- `/api/content` — Health hub content
- `/api/admin` — Admin management and health plans
- `/api/wellness` — Diet, fitness, longevity, ayurveda, and wellness goals
- `/api/zoom` — Zoom consultation meetings

## Deployment

- **Admin Dashboard:** Configured for static hosting on Render via [`render.yaml`](render.yaml) (`pnpm install --prod=false && pnpm --filter @mission100/admin build` publishing `./apps/admin/dist`).
- **Backend API:** Designed for Node.js hosting (e.g., Hostinger / Render) with environment variables injected via host settings.

## Documentation

- [System Architecture](ARCHITECTURE.md)
- [Documentation Index](docs/README.md)
- [Migration & Planning Docs](plans/README.md)
