// ═══════════════════════════════════════════════════
// Mission100 — WellnessGoal Mongoose Model
// Collection: wellness_goals
// ═══════════════════════════════════════════════════

import { Schema, model } from 'mongoose';

const WellnessGoalSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
        type: String, enum: ['STEPS', 'WATER_INTAKE', 'SLEEP', 'EXERCISE',
            'WEIGHT', 'MEDITATION', 'CALORIES'],
        required: true
    },
    target: { type: Number, required: true, min: 0 },
    current: { type: Number, default: 0, min: 0 },
    unit: { type: String, required: true, maxlength: 20 },
    startDate: { type: Date, required: true },
    endDate: { type: Date },
    isCompleted: { type: Boolean, default: false },

    // Progress log
    progressLog: [{
        date: { type: Date, required: true },
        value: { type: Number, required: true },
        note: { type: String },
    }],
}, {
    timestamps: true,
    collection: 'wellness_goals',
});

// ─── Indexes ───
WellnessGoalSchema.index({ userId: 1, type: 1 });
WellnessGoalSchema.index({ userId: 1, isCompleted: 1 });
WellnessGoalSchema.index({ endDate: 1 }, { sparse: true });

export const WellnessGoal = model('WellnessGoal', WellnessGoalSchema);