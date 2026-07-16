// ═══════════════════════════════════════════════════
// Mission100 — Appointment Service
// Encapsulates all Mongoose appointment operations
// ═══════════════════════════════════════════════════

import { Appointment, Doctor, Consultation } from '../models';

// ─── Book Appointment ───
export async function bookAppointment(data: {
    patientId: string;
    doctorId: string;
    date: string;
    startTime: string;
    type: string;
    reason?: string;
    notes?: string;
    homeAddress?: {
        street?: string;
        city?: string;
        state?: string;
        pincode?: string;
        lat?: number;
        lng?: number;
        fullAddress?: string;
    };
}) {
    const { patientId, doctorId, date, startTime, type, reason, notes, homeAddress } = data;

    // Verify doctor exists
    const doctor = await Doctor.findById(doctorId).lean();
    if (!doctor) {
        throw new Error('Doctor not found.');
    }

    // Check slot availability
    const existingAppointment = await Appointment.findOne({
        doctorId,
        date: new Date(date),
        startTime,
        status: { $in: ['PENDING', 'CONFIRMED', 'IN_PROGRESS'] },
    }).lean();

    if (existingAppointment) {
        throw new Error('This slot is already booked.');
    }

    // Calculate end time (default 30 min slots)
    const [h, m] = startTime.split(':').map(Number);
    const endMinutes = h * 60 + m + 30;
    const endTime = `${Math.floor(endMinutes / 60).toString().padStart(2, '0')}:${(endMinutes % 60).toString().padStart(2, '0')}`;

    const appointment = await Appointment.create({
        patientId,
        doctorId,
        date: new Date(date),
        startTime,
        endTime,
        type,
        reason,
        notes,
        status: 'PENDING',
        ...(type === 'OFFLINE' && homeAddress ? { homeAddress } : {}),
    });

    // Create consultation record for online appointments
    if (type === 'ONLINE') {
        await Consultation.create({
            appointmentId: appointment._id,
            status: 'WAITING',
        });
    }

    return appointment.toObject();
}

// ─── Get My Appointments ───
export async function getMyAppointments(userId: string, filters: {
    status?: string;
    type?: string;
    upcoming?: boolean;
}) {
    const { status, type, upcoming } = filters;

    const query: Record<string, unknown> = {};

    // Check if user is doctor or patient
    const doctor = await Doctor.findOne({ userId }).lean();
    if (doctor) {
        query.doctorId = doctor._id;
    } else {
        query.patientId = userId;
    }

    if (status) query.status = status;
    if (type) query.type = type;
    if (upcoming) {
        // We only rely on status to determine if it's upcoming to avoid timezone edge cases.
        // PENDING or CONFIRMED appointments are inherently upcoming until marked COMPLETED/CANCELLED.
        query.status = { $in: ['PENDING', 'CONFIRMED'] };
    }

    const appointments = await Appointment.find(query)
        .sort({ date: -1 })
        .limit(50)
        .lean();

    // Collect unique doctor IDs
    const doctorIds = [...new Set(appointments.map((a) => a.doctorId?.toString()).filter(Boolean))];

    // Batch-fetch doctor info with user names
    const doctors = await Doctor.find({ _id: { $in: doctorIds } })
        .populate('userId', 'profile')
        .lean();

    const doctorMap: Record<string, any> = {};
    for (const doc of doctors) {
        const profile = (doc.userId as any)?.profile || {};
        const doctorName = [profile.firstName, profile.lastName].filter(Boolean).join(' ') || 'Doctor';
        doctorMap[doc._id.toString()] = {
            doctorName: doctorName,
            avatarUrl: profile.avatarUrl,
            specialization: doc.specialization,
            consultationFee: doc.consultationFee,
            rating: doc.rating,
        };
    }

    // Attach consultation ID for ONLINE appointments & doctor info
    const populatedAppointments = await Promise.all(appointments.map(async (appt) => {
        const enriched = {
            ...appt,
            doctorInfo: doctorMap[appt.doctorId?.toString()] || null,
        };
        if (appt.type === 'ONLINE') {
            const consultation = await Consultation.findOne({ appointmentId: appt._id }).lean();
            if (consultation) {
                return { ...enriched, consultationId: consultation._id };
            }
        }
        return enriched;
    }));

    return populatedAppointments;
}

// ─── Get Appointment by ID ───
export async function getAppointmentById(appointmentId: string) {
    const appointment = await Appointment.findById(appointmentId).lean();
    return appointment;
}

// ─── Update Appointment ───
export async function updateAppointment(appointmentId: string, updateData: Record<string, unknown>) {
    const appointment = await Appointment.findByIdAndUpdate(
        appointmentId,
        updateData,
        { new: true }
    ).lean();
    return appointment;
}

// ─── Cancel Appointment ───
export async function cancelAppointment(appointmentId: string, reason?: string) {
    const appointment = await Appointment.findByIdAndUpdate(
        appointmentId,
        { status: 'CANCELLED', notes: reason || 'Cancelled by user' },
        { new: true }
    ).lean();

    return appointment;
}

// ─── Reschedule Appointment ───
export async function rescheduleAppointment(appointmentId: string, data: { date: string; startTime: string }) {
    const { date, startTime } = data;

    const [h, m] = startTime.split(':').map(Number);
    const endMinutes = h * 60 + m + 30;
    const endTime = `${Math.floor(endMinutes / 60).toString().padStart(2, '0')}:${(endMinutes % 60).toString().padStart(2, '0')}`;

    const appointment = await Appointment.findByIdAndUpdate(
        appointmentId,
        {
            date: new Date(date),
            startTime,
            endTime,
            status: 'RESCHEDULED',
        },
        { new: true }
    ).lean();

    return appointment;
}

// ─── Count appointments ───
export async function countAppointments(query: Record<string, unknown>) {
    return Appointment.countDocuments(query);
}