// ═══════════════════════════════════════════════════
// Mission100 — Notification Mongoose Model
// Collection: notifications
// ═══════════════════════════════════════════════════

import { Schema, model } from 'mongoose';

const NotificationSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, maxlength: 100 },
    body: { type: String, required: true, maxlength: 500 },
    type: {
        type: String, enum: ['APPOINTMENT_REMINDER', 'APPOINTMENT_CONFIRMED',
            'APPOINTMENT_CANCELLED', 'MEDICINE_REMINDER',
            'DIET_REMINDER', 'WELLNESS_TIP', 'HEALTH_CAMPAIGN',
            'PRESCRIPTION_READY', 'PAYMENT_CONFIRMATION', 'SYSTEM'],
        required: true
    },
    channel: { type: String, enum: ['PUSH', 'EMAIL', 'SMS', 'IN_APP'], default: 'IN_APP' },
    data: { type: Schema.Types.Mixed },
    isRead: { type: Boolean, default: false },
    sentAt: { type: Date, default: Date.now },
}, {
    timestamps: true,
    collection: 'notifications',
});

// ─── Indexes ───
NotificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });
NotificationSchema.index({ userId: 1, createdAt: -1 });
NotificationSchema.index({ type: 1 });
NotificationSchema.index({ isRead: 1 });

// TTL index for auto-cleanup of old read notifications (90 days)
NotificationSchema.index({ sentAt: 1 }, { expireAfterSeconds: 7776000, partialFilterExpression: { isRead: true } });

export const Notification = model('Notification', NotificationSchema);