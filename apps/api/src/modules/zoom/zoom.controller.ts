// ═══════════════════════════════════════════════════
// Mission100 — Zoom Meeting Controller
// REST API endpoints for Zoom meeting lifecycle
// ═══════════════════════════════════════════════════

import { Request, Response, NextFunction } from 'express';
import * as zoomService from '../../services/zoom.service';
import { auditLog } from '../../middleware/audit';
import logger from '../../config/logger';

// ─── Error Response Helper ───
function errorResponse(res: Response, status: number, code: string, message: string) {
    res.status(status).json({ success: false, error: message, code });
}

// ─── Generate SDK Signature ───
// POST /api/zoom/signature
export async function generateSignature(req: Request, res: Response, next: NextFunction) {
    try {
        const { meetingNumber, role = 0 } = req.body;

        if (!meetingNumber) {
            errorResponse(res, 400, 'MISSING_PARAMS', 'meetingNumber is required.');
            return;
        }

        const signature = zoomService.generateZoomSDKSignature(
            String(meetingNumber),
            Number(role) // 0 = attendee, 1 = host
        );

        res.json({
            success: true,
            data: {
                signature,
                sdkKey: process.env.ZOOM_SDK_KEY || '',
            },
        });
    } catch (error: any) {
        logger.error('Generate signature error:', error);
        next(error);
    }
}

// ─── Join SDK ───
// POST /api/zoom/join-sdk/:appointmentId
// Creates meeting (or reuses existing) + returns SDK signature in one call
export async function joinSdk(req: Request, res: Response, next: NextFunction) {
    try {
        const { appointmentId } = req.params;
        const userId = req.user!.id;
        const userRole = req.user!.role;
        const isHost = userRole === 'DOCTOR';
        const sdkRole = isHost ? 1 : 0;

        // Ensure a meeting record exists (create if it doesn't)
        let meeting: any = null;
        try {
            meeting = await zoomService.getMeetingDetails(appointmentId);
        } catch {
            // Meeting doesn't exist, create it
        }

        if (!meeting || meeting.status === 'ENDED' || meeting.status === 'CANCELLED') {
            try {
                // Create meeting (will use SDK-only fallback if no REST credentials)
                meeting = await zoomService.createMeeting({
                    appointmentId,
                    doctorId: req.body.doctorId || '',
                    patientId: userId,
                    topic: 'Mission100 Medical Consultation',
                    duration: 30,
                });
            } catch (createErr: any) {
                // If appointment doesn't exist in DB, generate SDK-only credentials directly
                logger.warn(`Could not create meeting for ${appointmentId}: ${createErr.message}. Using SDK-only mode.`);
                const crypto = await import('crypto');
                const hash = crypto.createHash('sha256').update(appointmentId).digest('hex');
                const numericId = BigInt('0x' + hash.substring(0, 15)).toString().substring(0, 10);
                const sdkOnlyMeetingId = numericId.padStart(10, '7');
                const sdkPassword = hash.substring(0, 8);
                
                meeting = {
                    zoomMeetingId: sdkOnlyMeetingId,
                    meetingPassword: sdkPassword,
                };
            }
        }

        // Generate real SDK signature
        const signature = zoomService.generateZoomSDKSignature(meeting.zoomMeetingId, sdkRole);

        await auditLog(userId, 'JOIN_ZOOM_SDK', 'zoom_meetings', appointmentId, {
            meetingNumber: meeting.zoomMeetingId,
            isHost,
        }, req);

        res.json({
            success: true,
            data: {
                meetingNumber: meeting.zoomMeetingId,
                meetingPassword: meeting.meetingPassword,
                signature,
                sdkKey: process.env.ZOOM_SDK_KEY || '',
                isHost,
                userName: isHost ? 'Doctor' : 'Patient',
            },
        });
    } catch (error: any) {
        logger.error('Join SDK error:', error);
        next(error);
    }
}

// ─── Create Meeting ───
// POST /api/zoom/meetings
export async function createMeeting(req: Request, res: Response, next: NextFunction) {
    try {
        const { appointmentId, doctorId, patientId, topic, duration, startTime } = req.body;

        if (!appointmentId || !doctorId || !patientId) {
            errorResponse(res, 400, 'MISSING_PARAMS', 'appointmentId, doctorId, and patientId are required.');
            return;
        }

        const meeting = await zoomService.createMeeting({
            appointmentId,
            doctorId,
            patientId,
            topic,
            duration,
            startTime,
        });

        await auditLog(req.user!.id, 'CREATE_ZOOM_MEETING', 'zoom_meetings', meeting?._id?.toString() || '', {
            appointmentId, doctorId, patientId, zoomMeetingId: meeting?.zoomMeetingId,
        }, req);

        res.status(201).json({
            success: true,
            message: 'Zoom meeting created successfully.',
            data: meeting,
        });
    } catch (error: any) {
        if (error.message === 'Appointment not found.') {
            errorResponse(res, 404, 'APPOINTMENT_NOT_FOUND', error.message);
            return;
        }
        logger.error('Create meeting error:', error);
        next(error);
    }
}

// ─── Join Meeting ───
// GET /api/zoom/meetings/:appointmentId/join
export async function joinMeeting(req: Request, res: Response, next: NextFunction) {
    try {
        const { appointmentId } = req.params;

        const meetingData = await zoomService.joinMeeting(
            appointmentId,
            req.user!.id,
            req.user!.role
        );

        await auditLog(req.user!.id, 'JOIN_ZOOM_MEETING', 'zoom_meetings', appointmentId, {
            meetingNumber: meetingData.meetingNumber,
        }, req);

        res.json({
            success: true,
            message: 'Meeting join details retrieved.',
            data: meetingData,
        });
    } catch (error: any) {
        switch (error.message) {
            case 'MEETING_NOT_FOUND':
                errorResponse(res, 404, 'MEETING_NOT_FOUND', 'No Zoom meeting found for this appointment.');
                return;
            case 'MEETING_CANCELLED':
                errorResponse(res, 410, 'MEETING_CANCELLED', 'This meeting has been cancelled.');
                return;
            case 'MEETING_EXPIRED':
                errorResponse(res, 410, 'MEETING_EXPIRED', 'This meeting has expired.');
                return;
            default:
                logger.error('Join meeting error:', error);
                next(error);
        }
    }
}

// ─── Start Meeting ───
// POST /api/zoom/meetings/:appointmentId/start
export async function startMeeting(req: Request, res: Response, next: NextFunction) {
    try {
        const { appointmentId } = req.params;

        const meeting = await zoomService.startMeeting(appointmentId);

        await auditLog(req.user!.id, 'START_ZOOM_MEETING', 'zoom_meetings', appointmentId, {
            zoomMeetingId: meeting?.zoomMeetingId,
        }, req);

        res.json({
            success: true,
            message: 'Meeting started.',
            data: meeting,
        });
    } catch (error: any) {
        if (error.message === 'MEETING_NOT_FOUND') {
            errorResponse(res, 404, 'MEETING_NOT_FOUND', 'No Zoom meeting found for this appointment.');
            return;
        }
        logger.error('Start meeting error:', error);
        next(error);
    }
}

// ─── End Meeting ───
// POST /api/zoom/meetings/:appointmentId/end
export async function endMeeting(req: Request, res: Response, next: NextFunction) {
    try {
        const { appointmentId } = req.params;

        const meeting = await zoomService.endMeeting(appointmentId);

        await auditLog(req.user!.id, 'END_ZOOM_MEETING', 'zoom_meetings', appointmentId, {
            zoomMeetingId: meeting?.zoomMeetingId,
            duration: meeting?.duration,
        }, req);

        // Automatically fetch and save recording after meeting ends
        try {
            const updatedMeeting = await zoomService.saveRecordingUrl(appointmentId);
            res.json({
                success: true,
                message: 'Meeting ended and recording saved.',
                data: {
                    ...updatedMeeting,
                    recordingUrl: updatedMeeting?.recordingUrl,
                },
            });
        } catch (recordingError: any) {
            // Meeting ended but recording could not be saved
            res.json({
                success: true,
                message: 'Meeting ended but recording retrieval failed.',
                data: {
                    ...meeting,
                    recordingWarning: 'Recording could not be retrieved. It may still be processing on Zoom.',
                },
            });
        }
    } catch (error: any) {
        if (error.message === 'MEETING_NOT_FOUND') {
            errorResponse(res, 404, 'MEETING_NOT_FOUND', 'No Zoom meeting found for this appointment.');
            return;
        }
        logger.error('End meeting error:', error);
        next(error);
    }
}

// ─── Get Meeting Details ───
// GET /api/zoom/meetings/:appointmentId
export async function getMeetingDetails(req: Request, res: Response, next: NextFunction) {
    try {
        const { appointmentId } = req.params;

        const meeting = await zoomService.getMeetingDetails(appointmentId);

        res.json({
            success: true,
            data: meeting,
        });
    } catch (error: any) {
        if (error.message === 'MEETING_NOT_FOUND') {
            errorResponse(res, 404, 'MEETING_NOT_FOUND', 'No Zoom meeting found for this appointment.');
            return;
        }
        logger.error('Get meeting details error:', error);
        next(error);
    }
}

// ─── Get Recording URL ───
// GET /api/zoom/meetings/:appointmentId/recording
export async function getRecordingUrl(req: Request, res: Response, next: NextFunction) {
    try {
        const { appointmentId } = req.params;

        const meeting = await zoomService.getMeetingDetails(appointmentId);

        if (meeting.recordingUrl) {
            res.json({
                success: true,
                data: {
                    recordingUrl: meeting.recordingUrl,
                    recordingFileUrl: meeting.recordingFileUrl,
                    recordingStatus: meeting.recordingStatus,
                    recordingDuration: meeting.recordingDuration,
                    recordingFileSize: meeting.recordingFileSize,
                },
            });
            return;
        }

        // If recording URL not yet saved, try to fetch it now
        try {
            const updatedMeeting = await zoomService.saveRecordingUrl(appointmentId);
            res.json({
                success: true,
                data: {
                    recordingUrl: updatedMeeting?.recordingUrl,
                    recordingFileUrl: updatedMeeting?.recordingFileUrl,
                    recordingStatus: updatedMeeting?.recordingStatus,
                    recordingDuration: updatedMeeting?.recordingDuration,
                    recordingFileSize: updatedMeeting?.recordingFileSize,
                },
            });
        } catch (recordingError: any) {
            res.json({
                success: true,
                data: {
                    recordingUrl: null,
                    recordingStatus: 'FAILED',
                    message: 'Recording not yet available. It may still be processing on Zoom.',
                },
            });
        }
    } catch (error: any) {
        if (error.message === 'MEETING_NOT_FOUND') {
            errorResponse(res, 404, 'MEETING_NOT_FOUND', 'No Zoom meeting found for this appointment.');
            return;
        }
        logger.error('Get recording error:', error);
        next(error);
    }
}

// ─── Cancel Meeting ───
// POST /api/zoom/meetings/:appointmentId/cancel
export async function cancelMeeting(req: Request, res: Response, next: NextFunction) {
    try {
        const { appointmentId } = req.params;

        const meeting = await zoomService.cancelMeeting(appointmentId);

        await auditLog(req.user!.id, 'CANCEL_ZOOM_MEETING', 'zoom_meetings', appointmentId, {
            zoomMeetingId: meeting?.zoomMeetingId,
        }, req);

        res.json({
            success: true,
            message: 'Meeting cancelled.',
            data: meeting,
        });
    } catch (error: any) {
        if (error.message === 'MEETING_NOT_FOUND') {
            errorResponse(res, 404, 'MEETING_NOT_FOUND', 'No Zoom meeting found for this appointment.');
            return;
        }
        logger.error('Cancel meeting error:', error);
        next(error);
    }
}

// ─── List Doctor Meetings ───
// GET /api/zoom/meetings/doctor/:doctorId
export async function listDoctorMeetings(req: Request, res: Response, next: NextFunction) {
    try {
        const { doctorId } = req.params;
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;

        const result = await zoomService.listMeetingsByDoctor(doctorId, page, limit);

        res.json({ success: true, data: result });
    } catch (error: any) {
        logger.error('List doctor meetings error:', error);
        next(error);
    }
}

// ─── List Patient Meetings ───
// GET /api/zoom/meetings/patient/:patientId
export async function listPatientMeetings(req: Request, res: Response, next: NextFunction) {
    try {
        const { patientId } = req.params;
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;

        const result = await zoomService.listMeetingsByPatient(patientId, page, limit);

        res.json({ success: true, data: result });
    } catch (error: any) {
        logger.error('List patient meetings error:', error);
        next(error);
    }
}

// ─── Webhook: Zoom Recording Completed ───
// POST /api/zoom/webhooks/recording
export async function recordingWebhook(req: Request, res: Response, next: NextFunction) {
    try {
        const { payload } = req.body;
        const meetingId = payload?.object?.id;

        if (!meetingId) {
            res.status(400).json({ success: false, error: 'Missing meeting ID in webhook payload.' });
            return;
        }

        logger.info(`Zoom recording webhook received for meeting: ${meetingId}`);

        // Find the meeting and save the recording
        const meeting = await zoomService.getMeetingByZoomId(String(meetingId));

        const updatedMeeting = await zoomService.saveRecordingUrl(meeting.appointmentId.toString());

        res.json({
            success: true,
            message: 'Recording webhook processed.',
            data: { recordingUrl: updatedMeeting?.recordingUrl },
        });
    } catch (error: any) {
        if (error.message === 'MEETING_NOT_FOUND') {
            res.status(404).json({ success: false, error: 'Meeting not found.' });
            return;
        }
        logger.error('Recording webhook error:', error);
        next(error);
    }
}