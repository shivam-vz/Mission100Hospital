// ═══════════════════════════════════════════════════
// Mission100 — AyurvedaProfile Mongoose Model (NEW)
// Collection: ayurveda_profiles
// ═══════════════════════════════════════════════════

import { Schema, model } from 'mongoose';

const AyurvedaProfileSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },

    // Dosha assessment
    primaryDosha: { type: String, enum: ['VATA', 'PITTA', 'KAPHA', 'TRIDOSHIC'], required: true },
    secondaryDosha: { type: String, enum: ['VATA', 'PITTA', 'KAPHA'] },

    // Dosha scores (percentage distribution)
    doshaScores: {
        vata: { type: Number, min: 0, max: 100 },
        pitta: { type: Number, min: 0, max: 100 },
        kapha: { type: Number, min: 0, max: 100 },
    },

    // Prakriti (natural constitution)
    prakriti: {
        bodyType: { type: String, maxlength: 100 },
        skinType: { type: String, maxlength: 50 },
        digestionType: { type: String, maxlength: 50 },
        sleepPattern: { type: String, maxlength: 50 },
        temperament: { type: String, maxlength: 50 },
    },

    // Vikriti (current imbalance)
    vikriti: {
        imbalancedDosha: { type: String, enum: ['VATA', 'PITTA', 'KAPHA'] },
        symptoms: [String],
        severity: { type: String, enum: ['MILD', 'MODERATE', 'SEVERE'] },
    },

    // Ayurvedic recommendations
    recommendations: {
        diet: [String],
        lifestyle: [String],
        herbs: [String],
        yogaPractices: [String],
        exerciseTypes: [String],
        seasonalAdvice: { type: String },
    },

    assessmentDate: { type: Date, default: Date.now },
    assessedBy: { type: Schema.Types.ObjectId, ref: 'Doctor' }, // null if AI-assessed
}, {
    timestamps: true,
    collection: 'ayurveda_profiles',
});

// ─── Indexes ───
AyurvedaProfileSchema.index({ userId: 1 }, { unique: true });
AyurvedaProfileSchema.index({ primaryDosha: 1 });

export const AyurvedaProfile = model('AyurvedaProfile', AyurvedaProfileSchema);