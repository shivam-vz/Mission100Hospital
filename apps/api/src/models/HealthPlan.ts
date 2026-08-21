import { Schema, model } from 'mongoose';

const HealthPlanSchema = new Schema({
    name: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, required: true, maxlength: 1000 },
    price: { type: Number, required: true, min: 0 },
    features: [{ type: String }],
    isActive: { type: Boolean, default: true },
}, {
    timestamps: true,
    collection: 'health_plans',
});

HealthPlanSchema.index({ isActive: 1 });

export const HealthPlan = model('HealthPlan', HealthPlanSchema);
