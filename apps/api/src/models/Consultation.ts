// ═══════════════════════════════════════════════════
// Mission100 — Consultation Mongoose Model
// Collection: consultations
// Strategy: Separate collection with embedded SOAP notes and AI summary
// ═══════════════════════════════════════════════════

import { Schema, model } from 'mongoose';

// ─── Embedded Sub-Documents ───

const AISummarySchema = new Schema({
    symptoms: { type: [String], default: [] },
    severity: { type: String, enum: ['LOW', 'MODERATE', 'HIGH', 'CRITICAL'] },
    duration: { type: String },
    possibleConditions: { type: [String], default: [] },
    currentMedications: { type: [String], default: [] },
    allergies: { type: [String], default: [] },
    vitalSigns: { type: Map, of: String },
    summary: { type: String },
    recommendations: { type: [String], default: [] },
}, { _id: false });

const SOAPNotesSchema = new Schema({
    subjective: { type: String, maxlength: 2000 },
    objective: { type: String, maxlength: 2000 },
    assessment: { type: String, maxlength: 2000 },
    plan: { type: String, maxlength: 2000 },
}, { _id: false });

const AIMessageSchema = new Schema({
    role: { type: String, enum: ['system', 'assistant', 'user'], required: true },
    content: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
}, { _id: true });

// ─── Main Consultation Schema ───

const ConsultationSchema = new Schema({
    appointmentId: { type: Schema.Types.ObjectId, ref: 'Appointment', required: true, unique: true },
    roomUrl: { type: String },
    roomToken: { type: String },
    startedAt: { type: Date },
    endedAt: { type: Date },
    duration: { type: Number, min: 0 }, // minutes
    status: {
        type: String, enum: ['WAITING', 'AI_CONSULTATION', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
        default: 'WAITING'
    },

    // Embedded clinical data
    aiSummary: AISummarySchema,
    soapNotes: SOAPNotesSchema,
    aiMessages: [AIMessageSchema],

    followUpDate: { type: Date },
    followUpNotes: { type: String, maxlength: 500 },
    recordings: { type: [String], default: [] },
}, {
    timestamps: true,
    collection: 'consultations',
});

// ─── Indexes ───
ConsultationSchema.index({ appointmentId: 1 }, { unique: true });
ConsultationSchema.index({ status: 1 });
ConsultationSchema.index({ startedAt: -1 });

export const Consultation = model('Consultation', ConsultationSchema);