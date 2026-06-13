// ═══════════════════════════════════════════════════
// Mission100 — HappinessIndex Mongoose Model
// Collection: happiness_indices
// ═══════════════════════════════════════════════════

import { Schema, model } from 'mongoose';

const HappinessIndexSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: Date, required: true, default: Date.now },
    mood: { type: Number, required: true, min: 1, max: 5 },
    energyLevel: { type: Number, required: true, min: 1, max: 10 },
    sleepHours: { type: Number, required: true, min: 0, max: 24 },
    sleepQuality: { type: Number, required: true, min: 1, max: 10 },
    stressLevel: { type: Number, required: true, min: 1, max: 10 },
    socialInteraction: { type: Number, required: true, min: 1, max: 10 },
    gratitudeNotes: { type: String, maxlength: 500 },
    happinessScore: { type: Number, required: true, min: 0, max: 100 },

    // Trend data
    previousScore: { type: Number, min: 0, max: 100 },
    trend: { type: String, enum: ['IMPROVING', 'STABLE', 'DECLINING'] },
}, {
    timestamps: true,
    collection: 'happiness_indices',
});

// ─── Indexes ───
HappinessIndexSchema.index({ userId: 1, date: -1 });
HappinessIndexSchema.index({ happinessScore: -1 });

export const HappinessIndex = model('HappinessIndex', HappinessIndexSchema);