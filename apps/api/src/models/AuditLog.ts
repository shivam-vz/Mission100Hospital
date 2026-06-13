// ═══════════════════════════════════════════════════
// Mission100 — AuditLog Mongoose Model
// Collection: audit_logs
// ═══════════════════════════════════════════════════

import { Schema, model } from 'mongoose';

const AuditLogSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    action: { type: String, required: true, maxlength: 100 },
    resource: { type: String, required: true, maxlength: 50 },
    resourceId: { type: String },
    details: { type: Schema.Types.Mixed },
    ipAddress: { type: String },
    userAgent: { type: String },
    timestamp: { type: Date, default: Date.now },
}, {
    timestamps: true,
    collection: 'audit_logs',
});

// ─── Indexes ───
AuditLogSchema.index({ userId: 1, timestamp: -1 });
AuditLogSchema.index({ resource: 1, resourceId: 1 });
AuditLogSchema.index({ action: 1 });
AuditLogSchema.index({ timestamp: -1 });

// TTL: auto-delete audit logs older than 2 years (HIPAA minimum retention)
AuditLogSchema.index({ timestamp: 1 }, { expireAfterSeconds: 63072000 });

export const AuditLog = model('AuditLog', AuditLogSchema);