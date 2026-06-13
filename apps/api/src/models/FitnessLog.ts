// ═══════════════════════════════════════════════════
// Mission100 — FitnessLog Mongoose Model (NEW)
// Collection: fitness_logs
// ═══════════════════════════════════════════════════

import { Schema, model } from 'mongoose';

const FitnessLogSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: Date, required: true, default: Date.now },

    // Activity data
    steps: { type: Number, default: 0, min: 0 },
    distance: { type: Number, default: 0, min: 0 }, // km
    caloriesBurned: { type: Number, default: 0, min: 0 },
    activeMinutes: { type: Number, default: 0, min: 0 },

    // Exercise sessions
    exercises: [{
        type: { type: String, required: true }, // e.g. "Running", "Yoga", "Weight Training"
        duration: { type: Number, required: true, min: 0 }, // minutes
        intensity: { type: String, enum: ['LOW', 'MODERATE', 'HIGH', 'VERY_HIGH'] },
        calories: { type: Number, min: 0 },
        notes: { type: String, maxlength: 200 },
    }],

    // Heart rate data
    heartRate: {
        resting: { type: Number, min: 40, max: 200 },
        average: { type: Number, min: 40, max: 200 },
        maximum: { type: Number, min: 40, max: 220 },
    },

    // Sleep data
    sleep: {
        duration: { type: Number, min: 0, max: 24 }, // hours
        quality: { type: Number, min: 1, max: 10 },
        deepSleep: { type: Number, min: 0, max: 24 },
        lightSleep: { type: Number, min: 0, max: 24 },
    },

    // Water intake
    waterIntake: { type: Number, default: 0, min: 0 }, // liters

    // Source of data
    source: {
        type: String, enum: ['MANUAL', 'APPLE_HEALTH', 'GOOGLE_FIT', 'FITBIT', 'GARMIN'],
        default: 'MANUAL'
    },
}, {
    timestamps: true,
    collection: 'fitness_logs',
});

// ─── Indexes ───
FitnessLogSchema.index({ userId: 1, date: -1 });
FitnessLogSchema.index({ userId: 1, date: 1 }); // range queries for weekly/monthly aggregates
FitnessLogSchema.index({ source: 1 });

export const FitnessLog = model('FitnessLog', FitnessLogSchema);