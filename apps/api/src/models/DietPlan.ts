// ═══════════════════════════════════════════════════
// Mission100 — DietPlan Mongoose Model (NEW)
// Collection: diet_plans
// ═══════════════════════════════════════════════════

import { Schema, model } from 'mongoose';

// ─── Embedded Sub-Documents ───

const MealItemSchema = new Schema({
    name: { type: String, required: true },
    quantity: { type: String, required: true }, // e.g. "1 cup", "200g"
    calories: { type: Number, min: 0 },
    protein: { type: Number, min: 0 }, // grams
    carbs: { type: Number, min: 0 },
    fats: { type: Number, min: 0 },
    fiber: { type: Number, min: 0 },
    notes: { type: String, maxlength: 200 },
}, { _id: true });

const MealSchema = new Schema({
    type: {
        type: String, enum: ['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK_1', 'SNACK_2',
            'PRE_WORKOUT', 'POST_WORKOUT'], required: true
    },
    time: { type: String, match: /^\d{2}:\d{2}$/ },
    items: [MealItemSchema],
    totalCalories: { type: Number, min: 0 },
}, { _id: true });

// ─── Main DietPlan Schema ───

const DietPlanSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    doctorId: { type: Schema.Types.ObjectId, ref: 'Doctor' }, // null if AI-generated
    title: { type: String, required: true, maxlength: 100 },
    description: { type: String, maxlength: 500 },

    // Plan metadata
    goal: {
        type: String, enum: ['WEIGHT_LOSS', 'WEIGHT_GAIN', 'MAINTENANCE',
            'DIABETIC', 'HEART_HEALTHY', 'AYURVEDIC',
            'HIGH_PROTEIN', 'KETO', 'ANTI_INFLAMMATORY'],
        required: true
    },
    duration: { type: Number, min: 1 }, // days
    startDate: { type: Date, required: true },
    endDate: { type: Date },

    // Daily targets
    dailyTargets: {
        calories: { type: Number, required: true, min: 0 },
        protein: { type: Number, min: 0 },
        carbs: { type: Number, min: 0 },
        fats: { type: Number, min: 0 },
        fiber: { type: Number, min: 0 },
        water: { type: Number, min: 0 }, // liters
    },

    // Meals per day template
    meals: [MealSchema],

    // Dietary restrictions
    restrictions: {
        allergies: [String],
        avoidFoods: [String],
        cuisinePreference: { type: String },
        vegetarian: { type: Boolean },
        vegan: { type: Boolean },
    },

    isActive: { type: Boolean, default: true },
}, {
    timestamps: true,
    collection: 'diet_plans',
});

// ─── Indexes ───
DietPlanSchema.index({ userId: 1, startDate: -1 });
DietPlanSchema.index({ userId: 1, isActive: 1 });
DietPlanSchema.index({ goal: 1 });

export const DietPlan = model('DietPlan', DietPlanSchema);