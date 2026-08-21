// ═══════════════════════════════════════════════════
// Mission100 — Doctor Mongoose Model
// Collection: doctors
// Strategy: Embed schedules; reference from appointments/prescriptions
// ═══════════════════════════════════════════════════

import { Schema, model } from 'mongoose';

// ─── Embedded Schedule Sub-Document ───

const DoctorScheduleSchema = new Schema({
    dayOfWeek: {
        type: String, enum: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'],
        required: true
    },
    startTime: { type: String, required: true, match: /^\d{2}:\d{2}$/ },
    endTime: { type: String, required: true, match: /^\d{2}:\d{2}$/ },
    slotDuration: { type: Number, default: 30, min: 10, max: 120 },
    isActive: { type: Boolean, default: true },
    consultationType: { type: String, enum: ['ONLINE', 'OFFLINE', 'BOTH'], default: 'BOTH' },
}, { _id: true, timestamps: true });

// ─── Main Doctor Schema ───

const DoctorSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    registrationNumber: { type: String, required: true, unique: true },
    specialization: { type: String, required: true },
    department: { type: String, required: true },
    experience: { type: Number, required: true, min: 0 },
    qualification: { type: String, required: true },
    bio: { type: String, maxlength: 1000 },
    consultationFee: { type: Number, default: 999, min: 0 },
    onlineConsultationFee: { type: Number, default: 499, min: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    totalReviews: { type: Number, default: 0 },
    totalConsultations: { type: Number, default: 0 },
    isVerified: { type: Boolean, default: false },
    isAvailableOnline: { type: Boolean, default: true },
    isAvailableOffline: { type: Boolean, default: true },
    languages: { type: [String], default: ['English', 'Hindi'] },
    shareToken: { type: String, unique: true, sparse: true },

    // Embedded schedules
    schedules: [DoctorScheduleSchema],
}, {
    timestamps: true,
    collection: 'doctors',
});

// ─── Indexes ───
DoctorSchema.index({ userId: 1 }, { unique: true });
DoctorSchema.index({ registrationNumber: 1 }, { unique: true });
DoctorSchema.index({ shareToken: 1 }, { unique: true, sparse: true });
DoctorSchema.index({ specialization: 1 });
DoctorSchema.index({ department: 1 });
DoctorSchema.index({ rating: -1 });
DoctorSchema.index({ isVerified: 1, isAvailableOnline: 1 });
DoctorSchema.index({ consultationFee: 1 });
DoctorSchema.index({ specialization: 1, rating: -1, isVerified: 1 }); // Compound for search
DoctorSchema.index({ '$**': 'text' }); // Text search on bio, specialization, department

export const Doctor = model('Doctor', DoctorSchema);