// ═══════════════════════════════════════════════════
// Mission100 — LongevityProfile Mongoose Model (NEW)
// Collection: longevity_profiles
// ═══════════════════════════════════════════════════

import { Schema, model } from 'mongoose';

const LongevityProfileSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },

    // Estimated biological age vs chronological age
    chronologicalAge: { type: Number, required: true, min: 0 },
    biologicalAge: { type: Number, required: true, min: 0 },
    ageDelta: { type: Number }, // biological - chronological (negative = aging slower)

    // Longevity score components
    longevityScore: { type: Number, min: 0, max: 100 },
    components: {
        cardiovascular: { type: Number, min: 0, max: 100 },
        metabolic: { type: Number, min: 0, max: 100 },
        inflammatory: { type: Number, min: 0, max: 100 },
        cognitive: { type: Number, min: 0, max: 100 },
        immune: { type: Number, min: 0, max: 100 },
        musculoskeletal: { type: Number, min: 0, max: 100 },
        respiratory: { type: Number, min: 0, max: 100 },
    },

    // Risk factors
    riskFactors: [{
        category: { type: String, required: true },
        factor: { type: String, required: true },
        severity: { type: String, enum: ['LOW', 'MODERATE', 'HIGH', 'CRITICAL'] },
        modifiable: { type: Boolean, default: true },
    }],

    // Longevity interventions
    interventions: [{
        type: { type: String, enum: ['DIET', 'EXERCISE', 'SUPPLEMENT', 'LIFESTYLE', 'MEDICAL'] },
        name: { type: String, required: true },
        description: { type: String },
        priority: { type: String, enum: ['HIGH', 'MEDIUM', 'LOW'] },
        status: { type: String, enum: ['RECOMMENDED', 'IN_PROGRESS', 'COMPLETED'], default: 'RECOMMENDED' },
    }],

    // Biomarkers tracked
    biomarkers: [{
        name: { type: String, required: true },
        value: { type: Number },
        unit: { type: String },
        optimalRange: { type: String },
        status: { type: String, enum: ['OPTIMAL', 'SUBOPTIMAL', 'AT_RISK', 'CRITICAL'] },
        lastChecked: { type: Date },
    }],

    lastCalculated: { type: Date, default: Date.now },
}, {
    timestamps: true,
    collection: 'longevity_profiles',
});

// ─── Indexes ───
LongevityProfileSchema.index({ userId: 1 }, { unique: true });
LongevityProfileSchema.index({ longevityScore: -1 });
LongevityProfileSchema.index({ biologicalAge: 1 });

export const LongevityProfile = model('LongevityProfile', LongevityProfileSchema);