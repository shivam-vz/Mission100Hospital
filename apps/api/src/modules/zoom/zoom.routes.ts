// ═══════════════════════════════════════════════════
// Mission100 — Zoom Meeting Routes
// ═══════════════════════════════════════════════════

import { Router } from 'express';
import * as zoomController from './zoom.controller';
import { authenticate } from '../../middleware/auth';

const router = Router();

// ─── SDK Signature ───
router.post('/signature', authenticate, zoomController.generateSignature);

// ─── SDK Join (creates meeting if needed + returns signature in one call) ───
router.post('/join-sdk/:appointmentId', authenticate, zoomController.joinSdk);

// ─── Meeting CRUD ───
router.post('/meetings', authenticate, zoomController.createMeeting);
router.get('/meetings/:appointmentId', authenticate, zoomController.getMeetingDetails);
router.get('/meetings/:appointmentId/join', authenticate, zoomController.joinMeeting);
router.post('/meetings/:appointmentId/start', authenticate, zoomController.startMeeting);
router.post('/meetings/:appointmentId/end', authenticate, zoomController.endMeeting);
router.post('/meetings/:appointmentId/cancel', authenticate, zoomController.cancelMeeting);

// ─── Recording ───
router.get('/meetings/:appointmentId/recording', authenticate, zoomController.getRecordingUrl);

// ─── List by Doctor/Patient ───
router.get('/meetings/doctor/:doctorId', authenticate, zoomController.listDoctorMeetings);
router.get('/meetings/patient/:patientId', authenticate, zoomController.listPatientMeetings);

// ─── Zoom Webhook (no auth — validated by Zoom's verification token) ───
router.post('/webhooks/recording', zoomController.recordingWebhook);

export default router;