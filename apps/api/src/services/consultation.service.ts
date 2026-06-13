// ═══════════════════════════════════════════════════
// Mission100 — Consultation Service
// Encapsulates all Mongoose consultation operations
// Note: SOAP notes, AI summary embedded in Consultation
// ═══════════════════════════════════════════════════

import { Consultation, Appointment, Doctor } from '../models';

// ─── Get Consultation ───
export async function getConsultation(consultationId: string) {
    const consultation = await Consultation.findById(consultationId).lean();
    return consultation;
}

// ─── Start Consultation ───
export async function startConsultation(consultationId: string) {
    const consultation = await Consultation.findByIdAndUpdate(
        consultationId,
        {
            status: 'IN_PROGRESS',
            startedAt: new Date(),
        },
        { new: true }
    ).lean();

    // Update appointment status
    if (consultation?.appointmentId) {
        await Appointment.findByIdAndUpdate(consultation.appointmentId, {
            status: 'IN_PROGRESS',
        });
    }

    return consultation;
}

// ─── End Consultation ───
export async function endConsultation(consultationId: string) {
    const now = new Date();
    const consultation = await Consultation.findById(consultationId).lean();
    if (!consultation) throw new Error('Consultation not found.');

    const duration = consultation.startedAt
        ? Math.round((now.getTime() - consultation.startedAt.getTime()) / 60000)
        : 0;

    const updated = await Consultation.findByIdAndUpdate(
        consultationId,
        {
            status: 'COMPLETED',
            endedAt: now,
            duration,
        },
        { new: true }
    ).lean();

    // Update appointment status
    if (updated?.appointmentId) {
        await Appointment.findByIdAndUpdate(updated.appointmentId, {
            status: 'COMPLETED',
        });

        // Update doctor's total consultations
        const appointment = await Appointment.findById(updated.appointmentId).lean();
        if (appointment?.doctorId) {
            await Doctor.updateOne(
                { _id: appointment.doctorId },
                { $inc: { totalConsultations: 1 } }
            );
        }
    }

    return updated;
}

// ─── Add SOAP Notes ───
export async function addSOAPNotes(consultationId: string, data: {
    subjective?: string;
    objective?: string;
    assessment?: string;
    plan?: string;
    followUpDate?: Date;
    followUpNotes?: string;
}) {
    const consultation = await Consultation.findByIdAndUpdate(
        consultationId,
        {
            soapNotes: {
                subjective: data.subjective,
                objective: data.objective,
                assessment: data.assessment,
                plan: data.plan,
            },
            followUpDate: data.followUpDate,
            followUpNotes: data.followUpNotes,
        },
        { new: true }
    ).lean();

    return consultation;
}

// ─── Update Consultation Room URL ───
export async function updateRoomUrl(consultationId: string, roomUrl: string) {
    const consultation = await Consultation.findByIdAndUpdate(
        consultationId,
        { roomUrl },
        { new: true }
    ).lean();
    return consultation;
}

// ─── Get Consultation with Appointment ───
export async function getConsultationWithAppointment(consultationId: string) {
    const consultation = await Consultation.findById(consultationId).lean();
    if (!consultation) return null;

    const appointment = consultation.appointmentId
        ? await Appointment.findById(consultation.appointmentId).lean()
        : null;

    return { consultation, appointment };
}

// ─── Update AI Summary ───
export async function updateAISummary(consultationId: string, summary: Record<string, unknown>) {
    const consultation = await Consultation.findByIdAndUpdate(
        consultationId,
        { aiSummary: summary, status: 'AI_CONSULTATION' },
        { new: true }
    ).lean();
    return consultation;
}