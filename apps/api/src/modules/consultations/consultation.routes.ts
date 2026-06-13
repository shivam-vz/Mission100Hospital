// ═══════════════════════════════════════════════════
// Mission100 — Consultation Routes
// ═══════════════════════════════════════════════════

import { Router } from 'express';
import * as consultationController from './consultation.controller';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { soapNotesSchema } from '@mission100/validation';

const router = Router();

router.get('/:id', authenticate, consultationController.getConsultation);
router.post('/:id/start', authenticate, consultationController.startConsultation);
router.post('/:id/end', authenticate, consultationController.endConsultation);
router.post('/:id/soap-notes', authenticate, validate(soapNotesSchema), consultationController.addSOAPNotes);
router.post('/:id/room', authenticate, consultationController.createVideoRoom);
router.get('/:id/room-token', authenticate, consultationController.getRoomToken);

export default router;
