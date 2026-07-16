// ═══════════════════════════════════════════════════
// Mission100 — Appointment Mongoose Model
// Collection: appointments
// Strategy: Separate collection — heavily queried independently with pagination + filtering
// ═══════════════════════════════════════════════════

import { Schema, model } from 'mongoose';

const AppointmentSchema = new Schema({
    patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    doctorId: { type: Schema.Types.ObjectId, ref: 'Doctor', required: true },
    date: { type: Date, required: true },
    startTime: { type: String, required: true, match: /^\d{2}:\d{2}$/ },
    endTime: { type: String, required: true, match: /^\d{2}:\d{2}$/ },
    type: { type: String, enum: ['ONLINE', 'OFFLINE'], required: true },
    status: {
        type: String, enum: ['PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED',
            'CANCELLED', 'NO_SHOW', 'RESCHEDULED'],
        default: 'PENDING', required: true
    },
    reason: { type: String, maxlength: 500 },
    notes: { type: String, maxlength: 1000 },
    homeAddress: {
        street: { type: String, maxlength: 300 },
        city: { type: String, maxlength: 100 },
        state: { type: String, maxlength: 100 },
        pincode: { type: String, maxlength: 10 },
        lat: { type: Number },
        lng: { type: Number },
        fullAddress: { type: String, maxlength: 500 },
    },
}, {
    timestamps: true,
    collection: 'appointments',
});

// ─── Indexes ───
AppointmentSchema.index({ patientId: 1, date: -1 });
AppointmentSchema.index({ doctorId: 1, date: -1 });
AppointmentSchema.index({ date: 1, status: 1 });
AppointmentSchema.index({ status: 1 });
AppointmentSchema.index({ patientId: 1, status: 1 });
AppointmentSchema.index({ doctorId: 1, status: 1, date: 1 }); // Doctor's daily schedule query
AppointmentSchema.index({ createdAt: -1 });

export const Appointment = model('Appointment', AppointmentSchema);