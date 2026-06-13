// ═══════════════════════════════════════════════════
// Mission100 — RefreshToken Mongoose Model
// Collection: refresh_tokens
// ═══════════════════════════════════════════════════

import { Schema, model } from 'mongoose';

const RefreshTokenSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    token: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
    isRevoked: { type: Boolean, default: false },
}, {
    timestamps: true,
    collection: 'refresh_tokens',
});

// ─── Indexes ───
RefreshTokenSchema.index({ token: 1 }, { unique: true });
RefreshTokenSchema.index({ userId: 1 });
RefreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // Auto-delete expired tokens

export const RefreshToken = model('RefreshToken', RefreshTokenSchema);