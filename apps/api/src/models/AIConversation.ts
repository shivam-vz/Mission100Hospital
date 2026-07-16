// ═══════════════════════════════════════════════════
// Mission100 — AIConversation Mongoose Model
// Collection: ai_conversations
// ═══════════════════════════════════════════════════

import { Schema, model } from 'mongoose';

// ─── Embedded Sub-Documents ───

const AIMessageSubSchema = new Schema({
    role: { type: String, enum: ['system', 'assistant', 'user'], required: true },
    content: { type: String, default: '' },
    imageUrl: { type: String },
    timestamp: { type: Date, default: Date.now },
    recommendedDoctor: { type: Object },
}, { _id: true });

const AISummarySubSchema = new Schema({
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

// ─── Main AIConversation Schema ───

const AIConversationSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    consultationId: { type: Schema.Types.ObjectId, ref: 'Consultation', sparse: true },
    type: {
        type: String, enum: ['PRE_CONSULTATION', 'SYMPTOM_CHECKER',
            'REPORT_ANALYSIS', 'WELLNESS_COACH', 'HEALTH_FAQ'],
        required: true
    },
    messages: [AIMessageSubSchema],
    summary: AISummarySubSchema,
    completedAt: { type: Date },
}, {
    timestamps: true,
    collection: 'ai_conversations',
});

// ─── Indexes ───
AIConversationSchema.index({ userId: 1, createdAt: -1 });
AIConversationSchema.index({ consultationId: 1 }, { sparse: true });
AIConversationSchema.index({ type: 1 });

export const AIConversation = model('AIConversation', AIConversationSchema);