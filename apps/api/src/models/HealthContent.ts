// ═══════════════════════════════════════════════════
// Mission100 — HealthContent Mongoose Model
// Collection: health_content
// ═══════════════════════════════════════════════════

import { Schema, model } from 'mongoose';

const HealthContentSchema = new Schema({
    title: { type: String, required: true, maxlength: 200 },
    description: { type: String, maxlength: 500 },
    type: { type: String, enum: ['ARTICLE', 'VIDEO', 'TIP', 'DIET_PLAN', 'EXERCISE'], required: true },
    category: { type: String, required: true, maxlength: 50 },
    thumbnailUrl: { type: String },
    contentUrl: { type: String },
    body: { type: String },
    tags: { type: [String], default: [] },
    isPublished: { type: Boolean, default: false },
    authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    viewCount: { type: Number, default: 0 },
}, {
    timestamps: true,
    collection: 'health_content',
});

// ─── Indexes ───
HealthContentSchema.index({ type: 1, isPublished: 1 });
HealthContentSchema.index({ category: 1, isPublished: 1 });
HealthContentSchema.index({ isPublished: 1, createdAt: -1 });
HealthContentSchema.index({ tags: 1 });
HealthContentSchema.index({ '$**': 'text' }); // Full-text search

export const HealthContent = model('HealthContent', HealthContentSchema);