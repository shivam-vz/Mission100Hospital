// ═══════════════════════════════════════════════════
// Mission100 — Doctor Routes
// ═══════════════════════════════════════════════════

import { Router } from 'express';
import * as doctorController from './doctor.controller';
import { authenticate, optionalAuth } from '../../middleware/auth';
import { requireDoctor } from '../../middleware/rbac';
import { validate } from '../../middleware/validate';
import { doctorProfileSchema, doctorScheduleSchema, doctorSearchSchema } from '@mission100/validation';

const router = Router();

// ⚠️ NOTE: Doctor-only `/me/*` routes MUST be defined BEFORE `/:id` wildcard
// Otherwise Express will match `me` as an `:id` parameter.

// Public
router.get('/search', optionalAuth, validate(doctorSearchSchema, 'query'), doctorController.searchDoctors);
router.get('/specializations', doctorController.getSpecializations);
router.get('/departments', doctorController.getDepartments);

// Doctor-only (authenticated) — defined before /:id to avoid route collision
router.get('/me/dashboard', authenticate, requireDoctor, doctorController.getDoctorDashboard);
router.get('/me/patients', authenticate, requireDoctor, doctorController.getMyPatients);
router.get('/me/schedules', authenticate, requireDoctor, doctorController.getMySchedules);
router.get('/me/profile', authenticate, requireDoctor, doctorController.getMyDoctorProfile);
router.get('/me/consultations', authenticate, requireDoctor, doctorController.getMyConsultations);
router.post('/me/share', authenticate, requireDoctor, doctorController.generateShareToken);
router.put('/profile', authenticate, requireDoctor, validate(doctorProfileSchema), doctorController.updateDoctorProfile);
router.post('/schedule', authenticate, requireDoctor, validate(doctorScheduleSchema), doctorController.addSchedule);
router.put('/schedule/:id', authenticate, requireDoctor, doctorController.updateSchedule);
router.delete('/schedule/:id', authenticate, requireDoctor, doctorController.deleteSchedule);

// Public — shared profile (must be BEFORE /:id wildcard)
router.get('/shared/:token', optionalAuth, doctorController.getDoctorByShareToken);
router.post('/:id/share', authenticate, doctorController.generateShareTokenForDoctor);

// Public — dynamic ID routes (must be AFTER /me/*, /profile, and /shared/* routes)
router.get('/:id', optionalAuth, doctorController.getDoctorById);
router.get('/:id/slots', doctorController.getAvailableSlots);
router.get('/:id/reviews', doctorController.getDoctorReviews);

// Reviews (patient)
router.post('/:id/reviews', authenticate, doctorController.addReview);

export default router;
