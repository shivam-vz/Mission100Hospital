// ═══════════════════════════════════════════════════
// Mission100 — Doctor Service
// Encapsulates all Mongoose doctor operations
// Note: schedules are embedded in Doctor
// ═══════════════════════════════════════════════════

import { Doctor, DoctorReview, Appointment, Consultation, Payment } from '../models';
import { getTimeSlots } from '@mission100/utils';

// ─── Search Doctors ───
export async function searchDoctors(filters: {
    search?: string;
    specialization?: string;
    department?: string;
    minExperience?: number;
    maxFee?: number;
    minRating?: number;
    isAvailableOnline?: boolean;
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: string;
}) {
    const {
        search, specialization, department, minExperience,
        maxFee, minRating, isAvailableOnline,
        page = 1, limit = 10, sortBy = 'rating', sortOrder = 'desc',
    } = filters;

    const query: Record<string, unknown> = { isVerified: true };

    if (specialization) query.specialization = specialization;
    if (department) query.department = department;
    if (minExperience) query.experience = { $gte: minExperience };
    if (maxFee) query.consultationFee = { $lte: maxFee };
    if (minRating) query.rating = { $gte: minRating };
    if (isAvailableOnline) query.isAvailableOnline = true;

    // Text search or regex search
    if (search) {
        query.$or = [
            { specialization: { $regex: search, $options: 'i' } },
            { department: { $regex: search, $options: 'i' } },
            { bio: { $regex: search, $options: 'i' } },
        ];
    }

    const sort: Record<string, 1 | -1> = {};
    if (sortBy === 'fee') sort.consultationFee = sortOrder === 'desc' ? -1 : 1;
    else if (sortBy === 'experience') sort.experience = sortOrder === 'desc' ? -1 : 1;
    else if (sortBy === 'rating') sort.rating = sortOrder === 'desc' ? -1 : 1;
    else sort.createdAt = sortOrder === 'desc' ? -1 : 1;

    const skip = (page - 1) * limit;

    const [doctors, total] = await Promise.all([
        Doctor.find(query)
            .populate('userId', 'email role profile')
            .sort(sort)
            .skip(skip)
            .limit(limit)
            .lean(),
        Doctor.countDocuments(query),
    ]);

    return {
        doctors,
        meta: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
}

// ─── Get Doctor by ID ───
export async function getDoctorById(doctorId: string) {
    const doctor = await Doctor.findById(doctorId)
        .populate('userId', 'email role profile')
        .lean();

    if (!doctor) return null;

    const reviews = await DoctorReview.find({ doctorId })
        .populate('patientId', 'email profile')
        .sort({ createdAt: -1 })
        .limit(10)
        .lean();

    return { ...doctor, reviews };
}

// ─── Get Available Slots ───
export async function getAvailableSlots(doctorId: string, dateStr: string) {
    const requestedDate = new Date(dateStr);
    const dayOfWeek = requestedDate.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();

    const doctor = await Doctor.findById(doctorId).lean();
    if (!doctor) return { date: dateStr, slots: [], message: 'Doctor not found.' };

    const schedules = doctor.schedules.filter(
        (s: any) => s.dayOfWeek === dayOfWeek && s.isActive
    );

    if (schedules.length === 0) {
        return { date: dateStr, slots: [], message: 'Doctor not available on this day.' };
    }

    // Get booked appointments for that date
    const bookedAppointments = await Appointment.find({
        doctorId,
        date: requestedDate,
        status: { $in: ['PENDING', 'CONFIRMED', 'IN_PROGRESS'] },
    }).select('startTime').lean();

    const bookedSlots = new Set(bookedAppointments.map(a => a.startTime));

    const allSlots: Array<{ time: string; available: boolean; type: string }> = [];
    for (const schedule of schedules) {
        const slots = getTimeSlots(schedule.startTime, schedule.endTime, schedule.slotDuration);
        for (const slot of slots) {
            allSlots.push({
                time: slot,
                available: !bookedSlots.has(slot),
                type: schedule.consultationType,
            });
        }
    }

    return { date: dateStr, dayOfWeek, slots: allSlots };
}

// ─── Get Doctor Reviews ───
export async function getDoctorReviews(doctorId: string) {
    const reviews = await DoctorReview.find({ doctorId })
        .populate('patientId', 'email profile')
        .sort({ createdAt: -1 })
        .limit(20)
        .lean();
    return reviews;
}

// ─── Update Doctor Profile ───
export async function updateDoctorProfile(userId: string, updateData: Record<string, unknown>) {
    const doctor = await Doctor.findOneAndUpdate(
        { userId },
        updateData,
        { new: true, upsert: true, setDefaultsOnInsert: true }
    ).lean();
    return doctor;
}

// ─── Doctor Dashboard ───
export async function getDoctorDashboard(userId: string) {
    const doctor = await Doctor.findOne({ userId }).lean();
    if (!doctor) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    const [
        todayAppointments,
        upcomingAppointments,
        pendingPrescriptionsCount,
        monthlyRevenue,
        totalPatientsCount,
        recentReviews,
    ] = await Promise.all([
        Appointment.find({
            doctorId: doctor._id,
            date: { $gte: today, $lt: tomorrow },
            status: { $in: ['CONFIRMED', 'IN_PROGRESS'] },
        }).populate('patientId', 'email profile')
            .sort({ startTime: 1 })
            .lean(),

        Appointment.find({
            doctorId: doctor._id,
            date: { $gte: tomorrow },
            status: { $in: ['PENDING', 'CONFIRMED'] },
        }).populate('patientId', 'email profile')
            .sort({ date: 1 })
            .limit(10)
            .lean(),

        Consultation.countDocuments({
            status: 'COMPLETED',
            // prescriptions would be checked via separate query
        }),

        Payment.aggregate([
            { $match: { status: 'COMPLETED', createdAt: { $gte: startOfMonth } } },
            { $group: { _id: null, total: { $sum: '$amount' } } },
        ]),

        Appointment.distinct('patientId', { doctorId: doctor._id })
            .then(ids => ids.length),

        DoctorReview.find({ doctorId: doctor._id })
            .populate('patientId', 'email profile')
            .sort({ createdAt: -1 })
            .limit(5)
            .lean(),
    ]);

    return {
        todayAppointments,
        upcomingConsultations: upcomingAppointments,
        pendingPrescriptions: pendingPrescriptionsCount,
        monthlyRevenue: monthlyRevenue[0]?.total || 0,
        totalPatients: totalPatientsCount,
        rating: doctor.rating,
        recentReviews,
    };
}

// ─── Schedule Management (embedded in Doctor) ───

export async function addSchedule(userId: string, scheduleData: {
    dayOfWeek: string;
    startTime: string;
    endTime: string;
    slotDuration?: number;
    consultationType?: string;
}) {
    const doctor = await Doctor.findOne({ userId });
    if (!doctor) return null;

    doctor.schedules.push(scheduleData as any);
    await doctor.save();

    return doctor.schedules[doctor.schedules.length - 1].toObject();
}

export async function updateSchedule(doctorId: string, scheduleId: string, updateData: Record<string, unknown>) {
    const setUpdate: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(updateData)) {
        setUpdate[`schedules.$.${key}`] = value;
    }

    const doctor = await Doctor.findOneAndUpdate(
        { _id: doctorId, 'schedules._id': scheduleId },
        { $set: setUpdate },
        { new: true }
    ).lean();

    const updated = doctor?.schedules?.find(
        (s: any) => s._id.toString() === scheduleId
    );
    return updated;
}

export async function deleteSchedule(doctorId: string, scheduleId: string) {
    await Doctor.updateOne(
        { _id: doctorId },
        { $pull: { schedules: { _id: scheduleId } } }
    );
}

// ─── My Patients ───
export async function getMyPatients(userId: string) {
    const doctor = await Doctor.findOne({ userId }).lean();
    if (!doctor) return null;

    const appointments = await Appointment.find({ doctorId: doctor._id })
        .populate('patientId', 'email profile')
        .sort({ createdAt: -1 })
        .limit(50)
        .lean();

    // Get unique patients
    const seen = new Set<string>();
    const patients: any[] = [];
    for (const apt of appointments) {
        const pid = apt.patientId?._id?.toString() || apt.patientId?.toString();
        if (pid && !seen.has(pid)) {
            seen.add(pid);
            patients.push(apt.patientId);
        }
    }

    return patients;
}

// ─── Share Token Management ───

export async function generateShareToken(doctorId: string): Promise<string | null> {
    const crypto = require('crypto');
    const token = crypto.randomBytes(16).toString('hex'); // 32-char unique token

    const doctor = await Doctor.findByIdAndUpdate(
        doctorId,
        { shareToken: token },
        { new: true }
    ).lean();

    return doctor?.shareToken || null;
}

export async function getDoctorByShareToken(token: string) {
    const doctor = await Doctor.findOne({ shareToken: token })
        .populate('userId', 'email role profile')
        .lean();

    if (!doctor) return null;

    const reviews = await DoctorReview.find({ doctorId: doctor._id })
        .populate('patientId', 'email profile')
        .sort({ createdAt: -1 })
        .limit(10)
        .lean();

    return { ...doctor, reviews };
}

// ─── Add Review ───
export async function addReview(doctorId: string, patientId: string, rating: number, comment?: string) {
    const review = await DoctorReview.create({
        doctorId,
        patientId,
        rating,
        comment,
    });

    // Recalculate average rating
    const stats = await DoctorReview.aggregate([
        { $match: { doctorId: new (require('mongoose').Types.ObjectId)(doctorId) } },
        { $group: { _id: null, avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);

    await Doctor.updateOne(
        { _id: doctorId },
        {
            rating: stats[0]?.avgRating || 0,
            totalReviews: stats[0]?.count || 0,
        }
    );

    return review.toObject();
}