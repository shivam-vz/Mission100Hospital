// ═══════════════════════════════════════════════════
// Mission100 — Consultation Controller
// ═══════════════════════════════════════════════════

import { Request, Response, NextFunction } from 'express';
import { env } from '../../config';
import * as consultationService from '../../services/consultation.service';
import { auditLog } from '../../middleware/audit';
import logger from '../../config/logger';

// ─── Get Consultation ───
export async function getConsultation(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await consultationService.getConsultationWithAppointment(req.params.id);

    if (!result) {
      res.status(404).json({ success: false, error: 'Consultation not found.' });
      return;
    }

    res.json({ success: true, data: { ...result.consultation, appointment: result.appointment } });
  } catch (error) {
    next(error);
  }
}

// ─── Start Consultation ───
export async function startConsultation(req: Request, res: Response, next: NextFunction) {
  try {
    const consultation = await consultationService.startConsultation(req.params.id);

    await auditLog(req.user!.id, 'START_CONSULTATION', 'consultations', req.params.id, {}, req);

    res.json({ success: true, data: consultation });
  } catch (error) {
    next(error);
  }
}

// ─── End Consultation ───
export async function endConsultation(req: Request, res: Response, next: NextFunction) {
  try {
    const updated = await consultationService.endConsultation(req.params.id);

    await auditLog(req.user!.id, 'END_CONSULTATION', 'consultations', req.params.id, { duration: updated?.duration }, req);

    res.json({ success: true, data: updated });
  } catch (error) {
    if (error instanceof Error && error.message === 'Consultation not found.') {
      res.status(404).json({ success: false, error: error.message });
      return;
    }
    next(error);
  }
}

// ─── Add SOAP Notes ───
export async function addSOAPNotes(req: Request, res: Response, next: NextFunction) {
  try {
    const { subjective, objective, assessment, plan, followUpDate, followUpNotes } = req.body;

    const consultation = await consultationService.addSOAPNotes(req.params.id, {
      subjective, objective, assessment, plan,
      followUpDate: followUpDate ? new Date(followUpDate) : undefined,
      followUpNotes,
    });

    res.json({ success: true, data: consultation, message: 'SOAP notes saved.' });
  } catch (error) {
    next(error);
  }
}

// ─── Create Video Room (Daily.co) ───
export async function createVideoRoom(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await consultationService.getConsultationWithAppointment(req.params.id);

    if (!result) {
      res.status(404).json({ success: false, error: 'Consultation not found.' });
      return;
    }

    const consultation = result.consultation;

    // If room already exists, return it
    if (consultation.roomUrl) {
      res.json({ success: true, data: { roomUrl: consultation.roomUrl } });
      return;
    }

    // Create room via Daily.co API (or mock in dev)
    let roomUrl = '';
    const consultationId = consultation._id.toString();

    if (env.dailyApiKey) {
      try {
        const response = await fetch(`${env.dailyApiUrl}/rooms`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${env.dailyApiKey}`,
          },
          body: JSON.stringify({
            name: `mission100-${consultationId.slice(0, 8)}`,
            privacy: 'private',
            properties: {
              max_participants: 4,
              enable_chat: true,
              enable_screenshare: true,
              exp: Math.floor(Date.now() / 1000) + 3600, // 1 hour
            },
          }),
        });
        const room = await response.json() as { url: string };
        roomUrl = room.url;
      } catch (error) {
        logger.error('Failed to create Daily.co room:', error);
        roomUrl = `https://mission100.daily.co/${consultationId.slice(0, 8)}`;
      }
    } else {
      // Mock URL for development
      roomUrl = `https://mission100.daily.co/${consultationId.slice(0, 8)}`;
    }

    await consultationService.updateRoomUrl(req.params.id, roomUrl);

    res.json({ success: true, data: { roomUrl } });
  } catch (error) {
    next(error);
  }
}

// ─── Get Room Token ───
export async function getRoomToken(req: Request, res: Response, next: NextFunction) {
  try {
    const consultation = await consultationService.getConsultation(req.params.id);

    if (!consultation || !consultation.roomUrl) {
      res.status(404).json({ success: false, error: 'Video room not found.' });
      return;
    }

    // Generate meeting token via Daily.co API (or mock)
    let token = '';
    if (env.dailyApiKey) {
      try {
        const response = await fetch(`${env.dailyApiUrl}/meeting-tokens`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${env.dailyApiKey}`,
          },
          body: JSON.stringify({
            properties: {
              room_name: consultation.roomUrl.split('/').pop(),
              user_name: req.user!.email,
              is_owner: req.user!.role === 'DOCTOR',
              exp: Math.floor(Date.now() / 1000) + 3600,
            },
          }),
        });
        const result = await response.json() as { token: string };
        token = result.token;
      } catch (error) {
        logger.error('Failed to create meeting token:', error);
        token = 'dev-mock-token';
      }
    } else {
      token = 'dev-mock-token-' + Date.now();
    }

    res.json({ success: true, data: { token, roomUrl: consultation.roomUrl } });
  } catch (error) {
    next(error);
  }
}
