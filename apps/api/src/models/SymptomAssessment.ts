// ═══════════════════════════════════════════════════
// Mission100 — SymptomAssessment Mongoose Model (NEW)
// Collection: symptom_assessments
// ═══════════════════════════════════════════════════

import { Schema, model } from 'mongoose';

// ─── Embedded Symptom Sub-Document ───

const SymptomItemSchema = new Schema({
    name: { type: String, required: true },
    severity: { type: String, enum: ['MILD', 'MODERATE', 'SEVERE'], required: true },
    duration: { type: String, required: true }, // e.g. "3 days", "1 week"
    bodyPart: { type: String },
    onsetDate: { type: Date },
}, { _id: true });

// ─── Main SymptomAssessment Schema ───

const SymptomAssessmentSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    consultationId: { type: Schema.Types.ObjectId, ref: 'Consultation' },

    symptoms: [SymptomItemSchema],

    // AI-assessed results
    aiAssessment: {
        possibleConditions: [{ name: String, probability: Number }],
        severityLevel: { type: String, enum: ['LOW', 'MODERATE', 'HIGH', 'CRITICAL'] },
        recommendation: { type: String },
        suggestedSpecializations: [String],
        urgencyLevel: { type: String, enum: ['LOW', 'MODERATE', 'HIGH', 'EMERGENCY'] },
    },

    // Patient context at assessment time
    patientContext: {
        age: { type: Number },
        gender: { type: String },
        existingConditions: [String],
        currentMedications: [String],
        knownAllergies: [String],
    },

    status: { type: String, enum: ['DRAFT', 'COMPLETED', 'REVIEWED'], default: 'DRAFT' },
}, {
    timestamps: true,
    collection: 'symptom_assessments',
});

// ─── Indexes ───
SymptomAssessmentSchema.index({ userId: 1, createdAt: -1 });
SymptomAssessmentSchema.index({ consultationId: 1 }, { sparse: true });
SymptomAssessmentSchema.index({ 'aiAssessment.severityLevel': 1 });
SymptomAssessmentSchema.index({ status: 1 });

export const SymptomAssessment = model('SymptomAssessment', SymptomAssessmentSchema);