// ═══════════════════════════════════════════════════
// Mission100 — MedicalRecord Mongoose Model (NEW)
// Collection: medical_records
// ═══════════════════════════════════════════════════

import { Schema, model } from 'mongoose';

const MedicalRecordSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, maxlength: 200 },
    type: {
        type: String, enum: ['LAB_REPORT', 'IMAGING', 'DISCHARGE_SUMMARY',
            'VACCINATION', 'PROCEDURE', 'OTHER'],
        required: true
    },
    date: { type: Date, required: true },

    // File references
    files: [{
        url: { type: String, required: true },
        fileName: { type: String, required: true },
        fileType: { type: String }, // pdf, jpg, png, dicom
        fileSize: { type: Number },
        s3Key: { type: String },
        uploadedAt: { type: Date, default: Date.now },
    }],

    // AI-extracted data from reports
    extractedData: {
        summary: { type: String },
        findings: [String],
        values: [{
            parameter: { type: String },
            value: { type: String },
            unit: { type: String },
            normalRange: { type: String },
            isAbnormal: { type: Boolean },
        }],
        aiConfidence: { type: Number, min: 0, max: 100 },
    },

    // Metadata
    facility: { type: String, maxlength: 100 },
    doctorName: { type: String, maxlength: 100 },
    tags: { type: [String], default: [] },
    isSharedWithDoctor: { type: Boolean, default: false },
    sharedWith: [{ type: Schema.Types.ObjectId, ref: 'Doctor' }],
}, {
    timestamps: true,
    collection: 'medical_records',
});

// ─── Indexes ───
MedicalRecordSchema.index({ userId: 1, date: -1 });
MedicalRecordSchema.index({ userId: 1, type: 1 });
MedicalRecordSchema.index({ tags: 1 });
MedicalRecordSchema.index({ '$**': 'text' }); // Full-text search on title, findings

export const MedicalRecord = model('MedicalRecord', MedicalRecordSchema);