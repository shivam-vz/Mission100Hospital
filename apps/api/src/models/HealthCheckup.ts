import { Schema, model } from 'mongoose';

const HealthCheckupSchema = new Schema({
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    focusArea: { type: String, required: true },
    preferredDate: { type: String, required: true },
    symptoms: { type: String },
    status: {
        type: String,
        enum: ['PENDING', 'REVIEWED', 'CANCELLED'],
        default: 'PENDING'
    }
}, {
    timestamps: true,
    collection: 'health_checkups'
});

HealthCheckupSchema.index({ user: 1, createdAt: -1 });
HealthCheckupSchema.index({ status: 1, createdAt: -1 });

export const HealthCheckup = model('HealthCheckup', HealthCheckupSchema);
