// ═══════════════════════════════════════════════════
// Mission100 — DoctorReview Mongoose Model
// Collection: doctor_reviews
// ═══════════════════════════════════════════════════

import { Schema, model } from 'mongoose';

const DoctorReviewSchema = new Schema({
    doctorId: { type: Schema.Types.ObjectId, ref: 'Doctor', required: true },
    patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, maxlength: 500 },
}, {
    timestamps: true,
    collection: 'doctor_reviews',
});

// ─── Indexes ───
DoctorReviewSchema.index({ doctorId: 1, patientId: 1 }, { unique: true });
DoctorReviewSchema.index({ doctorId: 1, createdAt: -1 });
DoctorReviewSchema.index({ rating: 1 });

export const DoctorReview = model('DoctorReview', DoctorReviewSchema);