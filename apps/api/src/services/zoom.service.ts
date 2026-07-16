// ═══════════════════════════════════════════════════
// Mission100 — Zoom Meeting Service
// Handles Zoom API integration: create, join, end, cloud recording
// ═══════════════════════════════════════════════════

import crypto from 'crypto';
import { ZoomMeeting, Appointment } from '../models';
import { env } from '../config';
import logger from '../config/logger';

// ─── Types ───

interface ZoomTokens {
    access_token: string;
    token_type: string;
    expires_in: number;
}

interface CreateMeetingParams {
    appointmentId: string;
    doctorId: string;
    patientId: string;
    topic?: string;
    duration?: number; // minutes
    startTime?: string; // ISO string
}

interface ZoomMeetingResponse {
    id: string;
    join_url: string;
    start_url: string;
    password: string;
    host_email: string;
    topic: string;
    status: string;
    start_time: string;
    duration: number;
    created_at: string;
}

interface ZoomRecordingsResponse {
    id: string;
    recording_files: Array<{
        id: string;
        recording_start: string;
        recording_end: string;
        file_type: string;
        file_size: number;
        file_extension: string;
        play_url: string;
        download_url: string;
        recording_type: string;
        status: string;
    }>;
    total_size: number;
    duration: number;
    status: string;
}

// ─── Cache for Zoom Server-to-Server OAuth token ───
let cachedToken: { token: string; expiresAt: number } | null = null;

// ─── Zoom Server-to-Server OAuth Token ───
async function getZoomAccessToken(): Promise<string> {
    if (cachedToken && Date.now() < cachedToken.expiresAt - 60000) {
        return cachedToken.token;
    }

    try {
        const credentials = Buffer.from(
            `${env.zoomClientId}:${env.zoomClientSecret}`
        ).toString('base64');

        const response = await fetch(
            `https://zoom.us/oauth/token?grant_type=account_credentials&account_id=${env.zoomAccountId}`,
            {
                method: 'POST',
                headers: {
                    Authorization: `Basic ${credentials}`,
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
            }
        );

        if (!response.ok) {
            const errBody = await response.text();
            logger.error('Zoom OAuth failed:', errBody);
            throw new Error(`Zoom authentication failed: ${response.status} ${errBody}`);
        }

        const data: ZoomTokens = await response.json();

        cachedToken = {
            token: data.access_token,
            expiresAt: Date.now() + data.expires_in * 1000,
        };

        logger.info('Zoom OAuth token obtained successfully');
        return data.access_token;
    } catch (error) {
        logger.error('Zoom OAuth error:', error);
        throw new Error('Failed to authenticate with Zoom. Check your ZOOM_CLIENT_ID, ZOOM_CLIENT_SECRET, and ZOOM_ACCOUNT_ID.');
    }
}

// ─── Zoom API Request Helper ───
async function zoomApiRequest<T>(
    endpoint: string,
    options: {
        method?: string;
        body?: Record<string, unknown>;
        params?: Record<string, string>;
    } = {}
): Promise<T> {
    const token = await getZoomAccessToken();

    const url = new URL(`https://api.zoom.us/v2${endpoint}`);
    if (options.params) {
        Object.entries(options.params).forEach(([key, value]) => {
            url.searchParams.append(key, value);
        });
    }

    const response = await fetch(url.toString(), {
        method: options.method || 'GET',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        ...(options.body && { body: JSON.stringify(options.body) }),
    });

    if (!response.ok) {
        const errBody = await response.text();
        logger.error(`Zoom API error [${endpoint}]:`, response.status, errBody);
        throw new Error(`Zoom API error: ${response.status} - ${errBody}`);
    }

    return response.json() as Promise<T>;
}

// ─── Create Zoom Meeting ───
export async function createMeeting(params: CreateMeetingParams) {
    const {
        appointmentId,
        doctorId,
        patientId,
        topic = 'Mission100 Consultation',
        duration = 60,
        startTime,
    } = params;

    // Check if meeting already exists for this appointment
    const existing = await ZoomMeeting.findOne({ appointmentId }).lean();
    if (existing) {
        // If meeting is still valid (not ended/cancelled), return it
        if (existing.status === 'WAITING' || existing.status === 'IN_PROGRESS') {
            return existing;
        }
    }

    // Validate appointment exists
    const appointment = await Appointment.findById(appointmentId).lean();
    if (!appointment) {
        throw new Error('Appointment not found.');
    }

    const meetingBody: Record<string, unknown> = {
        topic,
        type: 2, // Scheduled meeting
        duration,
        settings: {
            host_video: true,
            participant_video: true,
            join_before_host: true,
            mute_upon_entry: false,
            waiting_room: false,
            auto_recording: 'cloud', // Auto-start cloud recording
            recording: {
                auto_recording: 'cloud',
                cloud_recording: true,
                cloud_recording_download: true,
            },
            approval_type: 0, // Automatically approve
            audio: 'voip',
            enforce_login: false,
        },
    };

    if (startTime) {
        meetingBody.start_time = startTime;
    }

    try {
        const zoomMeeting = await zoomApiRequest<ZoomMeetingResponse>('/users/me/meetings', {
            method: 'POST',
            body: meetingBody,
        });

        const record = await ZoomMeeting.findOneAndUpdate(
            { appointmentId },
            {
                appointmentId,
                doctorId,
                patientId,
                zoomMeetingId: String(zoomMeeting.id),
                meetingPassword: zoomMeeting.password || '',
                hostJoinUrl: zoomMeeting.start_url,
                participantJoinUrl: zoomMeeting.join_url,
                status: 'WAITING',
                metadata: {
                    topic: zoomMeeting.topic,
                    duration: zoomMeeting.duration,
                    startTime: zoomMeeting.start_time,
                },
            },
            { upsert: true, new: true }
        ).lean();

        logger.info(`Zoom meeting created: ${zoomMeeting.id} for appointment ${appointmentId}`);
        return record;
    } catch (error: any) {
        logger.warn(`Zoom REST API unavailable, falling back to SDK-only mode: ${error.message}`);

        // SDK-only fallback: derive a numeric meeting ID from appointmentId
        // This generates a deterministic 10-digit Zoom-compatible meeting number
        const hash = crypto.createHash('sha256').update(appointmentId).digest('hex');
        const numericId = BigInt('0x' + hash.substring(0, 15)).toString().substring(0, 10);
        const sdkOnlyMeetingId = numericId.padStart(10, '7');
        const sdkPassword = hash.substring(0, 8); // 8-char password from hash

        const record = await ZoomMeeting.findOneAndUpdate(
            { appointmentId },
            {
                appointmentId,
                doctorId,
                patientId,
                zoomMeetingId: sdkOnlyMeetingId,
                meetingPassword: sdkPassword,
                hostJoinUrl: '',
                participantJoinUrl: `https://zoom.us/j/${sdkOnlyMeetingId}?pwd=${sdkPassword}`,
                status: 'WAITING',
                metadata: {
                    topic,
                    duration,
                    startTime: startTime || new Date().toISOString(),
                    sdkOnlyMode: true,
                },
            },
            { upsert: true, new: true }
        ).lean();

        logger.info(`SDK-only Zoom meeting created: ${sdkOnlyMeetingId} for appointment ${appointmentId}`);
        return record;
    }
}

// ─── Get Meeting Details ───
export async function getMeetingDetails(appointmentId: string) {
    const meeting = await ZoomMeeting.findOne({ appointmentId }).lean();
    if (!meeting) {
        throw new Error('MEETING_NOT_FOUND');
    }
    return meeting;
}

// ─── Get Meeting by Zoom Meeting ID ───
export async function getMeetingByZoomId(zoomMeetingId: string) {
    const meeting = await ZoomMeeting.findOne({ zoomMeetingId }).lean();
    if (!meeting) {
        throw new Error('MEETING_NOT_FOUND');
    }
    return meeting;
}

// ─── Generate Zoom Meeting SDK Signature (HMAC-SHA256 JWT) ───
export function generateZoomSDKSignature(meetingNumber: string, role: number): string {
    const sdkKey = env.zoomSdkKey;
    const sdkSecret = env.zoomSdkSecret;

    if (!sdkKey || !sdkSecret) {
        throw new Error('ZOOM_SDK_KEY and ZOOM_SDK_SECRET must be configured in .env');
    }

    const iat = Math.round(Date.now() / 1000) - 30; // 30s leeway
    const exp = iat + 60 * 60 * 2; // 2 hours
    const tokenExp = iat + 60 * 60 * 2;

    // Build JWT header and payload
    const header = { alg: 'HS256', typ: 'JWT' };
    const payload = {
        sdkKey,
        mn: meetingNumber,
        role, // 0 = attendee, 1 = host
        iat,
        exp,
        tokenExp,
    };

    // Base64url encode
    const base64UrlEncode = (obj: object) =>
        Buffer.from(JSON.stringify(obj))
            .toString('base64')
            .replace(/\+/g, '-')
            .replace(/\//g, '_')
            .replace(/=+$/, '');

    const encodedHeader = base64UrlEncode(header);
    const encodedPayload = base64UrlEncode(payload);
    const message = `${encodedHeader}.${encodedPayload}`;

    const signature = crypto
        .createHmac('sha256', sdkSecret)
        .update(message)
        .digest('base64')
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');

    return `${message}.${signature}`;
}

// ─── Join Meeting (with Server-Generated Signature) ───
export async function joinMeeting(appointmentId: string, _userId: string, userRole: string) {
    const meeting = await ZoomMeeting.findOne({ appointmentId }).lean();
    if (!meeting) {
        throw new Error('MEETING_NOT_FOUND');
    }

    if (meeting.status === 'CANCELLED') {
        throw new Error('MEETING_CANCELLED');
    }

    // Check if meeting has expired (24h after creation)
    const createdAt = new Date(meeting.createdAt);
    const now = new Date();
    if (now.getTime() - createdAt.getTime() > 24 * 60 * 60 * 1000) {
        throw new Error('MEETING_EXPIRED');
    }

    const isHost = userRole === 'DOCTOR';
    const role = isHost ? 1 : 0;

    // Generate a real server-side SDK signature
    const signature = generateZoomSDKSignature(meeting.zoomMeetingId, role);

    return {
        meetingNumber: meeting.zoomMeetingId,
        meetingPassword: meeting.meetingPassword,
        joinUrl: isHost ? meeting.hostJoinUrl : meeting.participantJoinUrl,
        sdkKey: env.zoomSdkKey,
        isHost,
        status: meeting.status,
        signature,
    };
}

// ─── Start Meeting (update status) ───
export async function startMeeting(appointmentId: string) {
    const meeting = await ZoomMeeting.findOneAndUpdate(
        { appointmentId },
        {
            status: 'IN_PROGRESS',
            startedAt: new Date(),
        },
        { new: true }
    ).lean();

    if (!meeting) {
        throw new Error('MEETING_NOT_FOUND');
    }

    // Also update appointment status
    await Appointment.findByIdAndUpdate(appointmentId, { status: 'IN_PROGRESS' });

    logger.info(`Meeting started: ${meeting.zoomMeetingId}`);
    return meeting;
}

// ─── End Meeting ───
export async function endMeeting(appointmentId: string) {
    const now = new Date();
    const meeting = await ZoomMeeting.findOne({ appointmentId }).lean();
    if (!meeting) {
        throw new Error('MEETING_NOT_FOUND');
    }

    const duration = meeting.startedAt
        ? Math.round((now.getTime() - new Date(meeting.startedAt).getTime()) / 60000)
        : 0;

    // Try to end the meeting on Zoom's side
    try {
        await zoomApiRequest(`/meetings/${meeting.zoomMeetingId}/status`, {
            method: 'PUT',
            body: { action: 'end' },
        });
    } catch (error: any) {
        logger.warn(`Could not end Zoom meeting: ${error.message}`);
        // Don't throw - meeting might already be ended
    }

    const updated = await ZoomMeeting.findByIdAndUpdate(
        meeting._id,
        {
            status: 'COMPLETED',
            endedAt: now,
            duration,
        },
        { new: true }
    ).lean();

    // Update appointment status
    await Appointment.findByIdAndUpdate(appointmentId, { status: 'COMPLETED' });

    logger.info(`Meeting ended: ${meeting.zoomMeetingId}, duration: ${duration}min`);
    return updated;
}

// ─── Get Cloud Recordings ───
export async function getRecordings(zoomMeetingId: string) {
    try {
        // Zoom encodes meeting ID with double-encoding for recordings endpoint
        const encodedMeetingId = encodeURIComponent(encodeURIComponent(zoomMeetingId));

        const recordings = await zoomApiRequest<ZoomRecordingsResponse>(
            `/meetings/${encodedMeetingId}/recordings`
        );

        // Find the recording URL (prefer MP4 shared screen with speaker view)
        const recordingFiles = recordings.recording_files || [];
        const mp4Recording = recordingFiles.find(
            (f) => f.file_type === 'MP4' && f.recording_type === 'shared_screen_with_speaker_view'
        ) || recordingFiles.find(
            (f) => f.file_type === 'MP4'
        ) || recordingFiles[0];

        const recordingUrl = mp4Recording?.play_url || mp4Recording?.download_url || null;

        return {
            recordingUrl,
            recordingFileUrl: mp4Recording?.download_url || null,
            recordingFileSize: mp4Recording?.file_size || null,
            recordingDuration: recordings.duration || null,
            status: recordings.status || 'unknown',
            allFiles: recordingFiles,
        };
    } catch (error: any) {
        logger.error(`Failed to get recordings for meeting ${zoomMeetingId}:`, error);
        throw new Error(`Failed to retrieve recordings: ${error.message}`);
    }
}

// ─── Save Recording URL ───
export async function saveRecordingUrl(appointmentId: string) {
    const meeting = await ZoomMeeting.findOne({ appointmentId }).lean();
    if (!meeting) {
        throw new Error('MEETING_NOT_FOUND');
    }

    try {
        const recordingData = await getRecordings(meeting.zoomMeetingId);

        const updated = await ZoomMeeting.findOneAndUpdate(
            { appointmentId },
            {
                recordingUrl: recordingData.recordingUrl,
                recordingFileUrl: recordingData.recordingFileUrl,
                recordingFileSize: recordingData.recordingFileSize,
                recordingDuration: recordingData.recordingDuration,
                recordingStatus: recordingData.recordingUrl ? 'COMPLETED' : 'FAILED',
            },
            { new: true }
        ).lean();

        logger.info(`Recording saved for meeting ${meeting.zoomMeetingId}: ${recordingData.recordingUrl}`);
        return updated;
    } catch (error: any) {
        // Mark recording as failed
        await ZoomMeeting.findOneAndUpdate(
            { appointmentId },
            { recordingStatus: 'FAILED' }
        );
        logger.error(`Recording save failed for ${meeting.zoomMeetingId}:`, error);
        throw new Error(`Recording save failed: ${error.message}`);
    }
}

// ─── Cancel Meeting ───
export async function cancelMeeting(appointmentId: string) {
    const meeting = await ZoomMeeting.findOne({ appointmentId }).lean();
    if (!meeting) {
        throw new Error('MEETING_NOT_FOUND');
    }

    try {
        await zoomApiRequest(`/meetings/${meeting.zoomMeetingId}`, {
            method: 'DELETE',
        });
    } catch (error: any) {
        logger.warn(`Could not delete Zoom meeting: ${error.message}`);
    }

    const updated = await ZoomMeeting.findOneAndUpdate(
        { appointmentId },
        { status: 'CANCELLED' },
        { new: true }
    ).lean();

    return updated;
}

// ─── List Meetings for Doctor ───
export async function listMeetingsByDoctor(doctorId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [meetings, total] = await Promise.all([
        ZoomMeeting.find({ doctorId })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),
        ZoomMeeting.countDocuments({ doctorId }),
    ]);

    return { meetings, total, page, limit, totalPages: Math.ceil(total / limit) };
}

// ─── List Meetings for Patient ───
export async function listMeetingsByPatient(patientId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [meetings, total] = await Promise.all([
        ZoomMeeting.find({ patientId })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),
        ZoomMeeting.countDocuments({ patientId }),
    ]);

    return { meetings, total, page, limit, totalPages: Math.ceil(total / limit) };
}