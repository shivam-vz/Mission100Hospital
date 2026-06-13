// ═══════════════════════════════════════════════════
// Mission100 — Appointment Routes
// ═══════════════════════════════════════════════════

import { Router } from 'express';
import * as appointmentController from './appointment.controller';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { bookAppointmentSchema, updateAppointmentSchema } from '@mission100/validation';

const router = Router();

router.post('/', authenticate, validate(bookAppointmentSchema), appointmentController.bookAppointment);
router.get('/', authenticate, appointmentController.getMyAppointments);
router.get('/:id', authenticate, appointmentController.getAppointmentById);
router.put('/:id', authenticate, validate(updateAppointmentSchema), appointmentController.updateAppointment);
router.post('/:id/cancel', authenticate, appointmentController.cancelAppointment);
router.post('/:id/reschedule', authenticate, appointmentController.rescheduleAppointment);

export default router;
