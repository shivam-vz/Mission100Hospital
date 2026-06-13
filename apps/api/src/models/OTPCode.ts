// ═══════════════════════════════════════════════════
// Mission100 — OTPCode Mongoose Model
// Collection: otp_codes
// ═══════════════════════════════════════════════════

import { Schema, model } from 'mongoose';

const OTPCodeSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: false },
    code: { type: String, required: true, length: 6 },
    phone: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    isUsed: { type: Boolean, default: false },
    purpose: { type: String, enum: ['LOGIN', 'PASSWORD_RESET', 'EMAIL_VERIFY'], default: 'LOGIN' },
}, {
    timestamps: true,
    collection: 'otp_codes',
});

// ─── Indexes ───
OTPCodeSchema.index({ phone: 1, code: 1 });
OTPCodeSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // Auto-delete expired OTPs

export const OTPCode = model('OTPCode', OTPCodeSchema);