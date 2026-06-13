// ═══════════════════════════════════════════════════
// Mission100 — Prescription Mongoose Model
// Collection: prescriptions
// Strategy: Separate collection with embedded medicine items
// ═══════════════════════════════════════════════════

import { Schema, model } from 'mongoose';

// ─── Embedded Medicine Sub-Document ───

const PrescriptionMedicineSchema = new Schema({
    name: { type: String, required: true, maxlength: 100 },
    dosage: { type: String, required: true, maxlength: 50 },
    frequency: { type: String, required: true, maxlength: 50 },
    duration: { type: String, required: true, maxlength: 50 },
    timing: {
        type: String, enum: ['BEFORE_FOOD', 'AFTER_FOOD', 'WITH_FOOD',
            'EMPTY_STOMACH', 'BEDTIME', 'AS_NEEDED'], required: true
    },
    instructions: { type: String, maxlength: 200 },
}, { _id: true });

// ─── Main Prescription Schema ───

const PrescriptionSchema = new Schema({
    consultationId: { type: Schema.Types.ObjectId, ref: 'Consultation', required: true, unique: true },
    doctorId: { type: Schema.Types.ObjectId, ref: 'Doctor', required: true },
    patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    diagnosis: { type: String, required: true, maxlength: 500 },

    // Embedded medicines
    medicines: [PrescriptionMedicineSchema],

    instructions: { type: String, maxlength: 1000 },
    followUpDate: { type: Date },
    pdfUrl: { type: String },
    handwrittenUrl: { type: String },
}, {
    timestamps: true,
    collection: 'prescriptions',
});

// ─── Indexes ───
PrescriptionSchema.index({ consultationId: 1 }, { unique: true });
PrescriptionSchema.index({ doctorId: 1, createdAt: -1 });
PrescriptionSchema.index({ patientId: 1, createdAt: -1 });

export const Prescription = model('Prescription', PrescriptionSchema);