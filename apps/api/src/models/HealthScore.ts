// ═══════════════════════════════════════════════════
// Mission100 — HealthScore Mongoose Model (NEW)
// Collection: health_scores
// ═══════════════════════════════════════════════════

import { Schema, model } from 'mongoose';

const HealthScoreSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    overallScore: { type: Number, required: true, min: 0, max: 100 },
    physicalScore: { type: Number, min: 0, max: 100 },
    mentalScore: { type: Number, min: 0, max: 100 },
    emotionalScore: { type: Number, min: 0, max: 100 },
    socialScore: { type: Number, min: 0, max: 100 },
    lifestyleScore: { type: Number, min: 0, max: 100 },

    // Score breakdown factors
    factors: [{
        name: { type: String, required: true },
        score: { type: Number, required: true, min: 0, max: 100 },
        weight: { type: Number, required: true, min: 0, max: 1 },
    }],

    // Trend tracking
    previousScore: { type: Number, min: 0, max: 100 },
    trendDirection: { type: String, enum: ['IMPROVING', 'STABLE', 'DECLINING'], default: 'STABLE' },
    calculatedAt: { type: Date, default: Date.now },
}, {
    timestamps: true,
    collection: 'health_scores',
});

// ─── Indexes ───
HealthScoreSchema.index({ userId: 1, calculatedAt: -1 });
HealthScoreSchema.index({ overallScore: -1 });

export const HealthScore = model('HealthScore', HealthScoreSchema);