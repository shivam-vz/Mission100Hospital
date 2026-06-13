// ═══════════════════════════════════════════════════
// Mission100 — Prescription Service
// Encapsulates all Mongoose prescription operations
// Note: medicines are embedded in Prescription
// ═══════════════════════════════════════════════════

import { Prescription, Doctor } from '../models';

// ─── Create Prescription ───
export async function createPrescription(data: {
    consultationId: string;
    doctorId: string;
    patientId: string;
    diagnosis: string;
    medicines: Array<Record<string, unknown>>;
    instructions?: string;
    followUpDate?: Date;
}) {
    const prescription = await Prescription.create(data);
    return prescription.toObject();
}

// ─── Get My Prescriptions ───
export async function getMyPrescriptions(userId: string) {
    const doctor = await Doctor.findOne({ userId }).lean();

    const query = doctor
        ? { doctorId: doctor._id }
        : { patientId: userId };

    const prescriptions = await Prescription.find(query)
        .sort({ createdAt: -1 })
        .limit(50)
        .lean();

    return prescriptions;
}

// ─── Get Prescription by ID ───
export async function getPrescriptionById(prescriptionId: string) {
    const prescription = await Prescription.findById(prescriptionId).lean();
    return prescription;
}

// ─── Find Doctor by User ───
export async function findDoctorByUserId(userId: string) {
    const doctor = await Doctor.findOne({ userId }).lean();
    return doctor;
}