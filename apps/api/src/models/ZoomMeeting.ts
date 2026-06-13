// ═══════════════════════════════════════════════════
// Mission100 — ZoomMeeting Mongoose Model
// Collection: zoom_meetings
// Strategy: Separate collection for Zoom meeting lifecycle tracking
// ═══════════════════════════════════════════════════

import { Schema, model } from 'mongoose';

const ZoomMeetingSchema = new Schema({
    appointmentId: { type: Schema.Types.ObjectId, ref: 'Appointment', required: true, unique: true },
    doctorId: { type: Schema.Types.ObjectId, ref: 'Doctor', required: true },
    patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    zoomMeetingId: { type: String, required: true },
    meetingPassword: { type: String },
    hostJoinUrl: { type: String },
    participantJoinUrl: { type: String },
    status: {
        type: String,
        enum: ['WAITING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'FAILED'],
        default: 'WAITING',
    },
    startedAt: { type: Date },
    endedAt: { type: Date },
    duration: { type: Number, min: 0 }, // minutes
    recordingUrl: { type: String },
    recordingStatus: {
        type: String,
        enum: ['NOT_STARTED', 'PROCESSING', 'COMPLETED', 'FAILED'],
        default: 'NOT_STARTED',
    },
    recordingFileUrl: { type: String },
    recordingFileSize: { type: Number }, // bytes
    recordingDuration: { type: Number }, // seconds
    metadata: { type: Schema.Types.Mixed, default: {} },
}, {
    timestamps: true,
    collection: 'zoom_meetings',
});

// ─── Indexes ───
ZoomMeetingSchema.index({ appointmentId: 1 }, { unique: true });
ZoomMeetingSchema.index({ zoomMeetingId: 1 });
ZoomMeetingSchema.index({ doctorId: 1, status: 1 });
ZoomMeetingSchema.index({ patientId: 1, status: 1 });
ZoomMeetingSchema.index({ status: 1 });
ZoomMeetingSchema.index({ createdAt: -1 });

export const ZoomMeeting = model('ZoomMeeting', ZoomMeetingSchema);