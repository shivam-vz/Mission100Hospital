// ═══════════════════════════════════════════════════
// Mission100 — User Mongoose Model
// Collection: users
// Strategy: Embed profile + medical data; reference appointments/payments separately
// ═══════════════════════════════════════════════════

import { Schema, model } from 'mongoose';

// ─── Embedded Sub-Documents ───

const UserProfileSchema = new Schema({
    firstName: { type: String, required: true, trim: true, maxlength: 50 },
    lastName: { type: String, required: true, trim: true, maxlength: 50 },
    dateOfBirth: { type: Date },
    gender: { type: String, enum: ['MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY'] },
    bloodGroup: {
        type: String, enum: ['A_POSITIVE', 'A_NEGATIVE', 'B_POSITIVE', 'B_NEGATIVE',
            'AB_POSITIVE', 'AB_NEGATIVE', 'O_POSITIVE', 'O_NEGATIVE']
    },
    height: { type: Number, min: 0, max: 300 },
    weight: { type: Number, min: 0, max: 500 },
    avatarUrl: { type: String },
    address: { type: String, maxlength: 200 },
    city: { type: String, maxlength: 50 },
    state: { type: String, maxlength: 50 },
    pincode: { type: String, match: /^\d{6}$/ },
    emergencyContact: { type: String, maxlength: 100 },
    emergencyPhone: { type: String, match: /^\+?[1-9]\d{9,14}$/ },
}, { _id: false });

const MedicalHistoryItemSchema = new Schema({
    condition: { type: String, required: true, maxlength: 200 },
    diagnosedDate: { type: Date },
    status: { type: String, enum: ['ACTIVE', 'RESOLVED', 'CHRONIC', 'MANAGED'], default: 'ACTIVE' },
    notes: { type: String, maxlength: 500 },
}, { _id: true, timestamps: true });

const AllergyItemSchema = new Schema({
    allergen: { type: String, required: true, maxlength: 100 },
    severity: { type: String, enum: ['MILD', 'MODERATE', 'SEVERE', 'LIFE_THREATENING'], required: true },
    reaction: { type: String, maxlength: 200 },
}, { _id: true });

const MedicationItemSchema = new Schema({
    name: { type: String, required: true, maxlength: 100 },
    dosage: { type: String, required: true, maxlength: 50 },
    frequency: { type: String, required: true, maxlength: 50 },
    startDate: { type: Date, required: true },
    endDate: { type: Date },
    prescribedBy: { type: String },
    isActive: { type: Boolean, default: true },
}, { _id: true, timestamps: true });

// ─── Main User Schema ───

const UserSchema = new Schema({
    email: { type: String, required: true, unique: true, lowercase: true, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
    phone: { type: String, sparse: true, unique: true, match: /^\+?[1-9]\d{9,14}$/ },
    passwordHash: { type: String },
    role: {
        type: String, enum: ['PATIENT', 'DOCTOR', 'STAFF_OPERATOR', 'ADMIN', 'SUPER_ADMIN'],
        required: true, default: 'PATIENT'
    },
    isActive: { type: Boolean, default: true },
    isVerified: { type: Boolean, default: false },
    googleId: { type: String, sparse: true, unique: true },
    appleId: { type: String, sparse: true, unique: true },
    fcmToken: { type: String },
    lastLoginAt: { type: Date },

    // Embedded sub-documents
    profile: UserProfileSchema,
    medicalHistory: [MedicalHistoryItemSchema],
    allergies: [AllergyItemSchema],
    medications: [MedicationItemSchema],

    // References
    assignedPlans: [{ type: Schema.Types.ObjectId, ref: 'HealthPlan' }],
}, {
    timestamps: true,
    collection: 'users',
});

// ─── Indexes ───
UserSchema.index({ email: 1 }, { unique: true });
UserSchema.index({ email: 1, isActive: 1 });
UserSchema.index({ phone: 1 }, { sparse: true, unique: true });
UserSchema.index({ role: 1 });
UserSchema.index({ googleId: 1 }, { sparse: true, unique: true });
UserSchema.index({ appleId: 1 }, { sparse: true, unique: true });
UserSchema.index({ 'profile.firstName': 1, 'profile.lastName': 1 });
UserSchema.index({ isActive: 1, role: 1 });
UserSchema.index({ createdAt: -1 });

// ─── Virtuals ───
UserSchema.virtual('fullName').get(function () {
    return this.profile ? `${this.profile.firstName} ${this.profile.lastName}` : '';
});

// ─── Ensure virtuals are included in JSON ───
UserSchema.set('toObject', { virtuals: true });
UserSchema.set('toJSON', { virtuals: true });

export const User = model('User', UserSchema);