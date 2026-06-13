// ═══════════════════════════════════════════════════
// Mission100 — Admin Service
// Encapsulates all Mongoose admin operations
// ═══════════════════════════════════════════════════

import { User, Doctor, Appointment, Consultation, Payment, AIConversation, AuditLog } from '../models';

// ─── Admin Dashboard ───
export async function getDashboard() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const startOfLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const [
        totalPatients,
        totalDoctors,
        activeConsultations,
        todayAppointments,
        monthlyRevenue,
        lastMonthRevenue,
        newUsersThisMonth,
        activeUsers,
    ] = await Promise.all([
        User.countDocuments({ role: 'PATIENT', isActive: true }),
        User.countDocuments({ role: 'DOCTOR', isActive: true }),
        Consultation.countDocuments({ status: 'IN_PROGRESS' }),
        Appointment.countDocuments({ date: { $gte: today } }),
        Payment.aggregate([
            { $match: { status: 'COMPLETED', createdAt: { $gte: startOfMonth } } },
            { $group: { _id: null, total: { $sum: '$amount' } } },
        ]),
        Payment.aggregate([
            { $match: { status: 'COMPLETED', createdAt: { $gte: startOfLastMonth, $lt: startOfMonth } } },
            { $group: { _id: null, total: { $sum: '$amount' } } },
        ]),
        User.countDocuments({ createdAt: { $gte: startOfMonth } }),
        User.countDocuments({ lastLoginAt: { $gte: yesterday } }),
    ]);

    const currentRevenue = monthlyRevenue[0]?.total || 0;
    const prevRevenue = lastMonthRevenue[0]?.total || 0;
    const revenueGrowth = prevRevenue > 0
        ? Math.round(((currentRevenue - prevRevenue) / prevRevenue) * 100)
        : 0;

    // Recent audit logs
    const recentAuditLogs = await AuditLog.find()
        .populate('userId', 'email profile')
        .sort({ timestamp: -1 })
        .limit(20)
        .lean();

    return {
        totalPatients,
        totalDoctors,
        activeConsultations,
        todayAppointments,
        monthlyRevenue: currentRevenue,
        revenueGrowth,
        activeUsers,
        newUsersThisMonth,
        platformHealth: {
            uptime: process.uptime(),
            apiLatency: 0,
            errorRate: 0,
            activeUsers,
        },
        recentActivity: recentAuditLogs.map(log => ({
            id: log._id,
            userId: log.userId,
            userName: (log.userId as any)?.profile
                ? `${(log.userId as any).profile.firstName} ${(log.userId as any).profile.lastName}`
                : 'System',
            action: log.action,
            resource: log.resource,
            resourceId: log.resourceId,
            ipAddress: log.ipAddress,
            timestamp: log.timestamp,
        })),
    };
}

// ─── User Management ───

export async function listUsers(filters: {
    role?: string;
    search?: string;
    isActive?: boolean;
    page?: number;
    limit?: number;
}) {
    const { role, search, isActive, page = 1, limit = 20 } = filters;
    const query: Record<string, unknown> = {};

    if (role) query.role = role;
    if (isActive !== undefined) query.isActive = isActive;
    if (search) {
        query.$or = [
            { email: { $regex: search, $options: 'i' } },
            { 'profile.firstName': { $regex: search, $options: 'i' } },
            { 'profile.lastName': { $regex: search, $options: 'i' } },
        ];
    }

    const skip = (page - 1) * limit;
    const [users, total] = await Promise.all([
        User.find(query)
            .select('-passwordHash -fcmToken')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),
        User.countDocuments(query),
    ]);

    return {
        users,
        meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
}

export async function updateUser(userId: string, data: { role?: string; isActive?: boolean; isVerified?: boolean }) {
    const user = await User.findByIdAndUpdate(userId, data, { new: true })
        .select('-passwordHash -fcmToken')
        .lean();
    return user;
}

export async function deactivateUser(userId: string) {
    await User.updateOne({ _id: userId }, { isActive: false });
}

// ─── Doctor Management ───

export async function listDoctors(filters: {
    verified?: boolean;
    search?: string;
    page?: number;
    limit?: number;
}) {
    const { verified, search, page = 1, limit = 20 } = filters;
    const query: Record<string, unknown> = {};

    if (verified !== undefined) query.isVerified = verified;
    if (search) {
        query.$or = [
            { specialization: { $regex: search, $options: 'i' } },
            { department: { $regex: search, $options: 'i' } },
        ];
    }

    const skip = (page - 1) * limit;
    const [doctors, total] = await Promise.all([
        Doctor.find(query)
            .populate('userId', 'email profile')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),
        Doctor.countDocuments(query),
    ]);

    return {
        doctors,
        meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
}

export async function verifyDoctor(doctorId: string) {
    const doctor = await Doctor.findByIdAndUpdate(doctorId, { isVerified: true }, { new: true }).lean();
    return doctor;
}

// ─── Appointment Monitoring ───
export async function listAppointments(filters: {
    status?: string;
    date?: string;
    page?: number;
    limit?: number;
}) {
    const { status, date, page = 1, limit = 20 } = filters;
    const query: Record<string, unknown> = {};
    if (status) query.status = status;
    if (date) query.date = new Date(date);

    const skip = (page - 1) * limit;
    const [appointments, total] = await Promise.all([
        Appointment.find(query)
            .populate('patientId', 'email profile')
            .populate('doctorId')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),
        Appointment.countDocuments(query),
    ]);

    return {
        appointments,
        meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
}

// ─── Payment & Revenue ───
export async function listPayments(filters: {
    status?: string;
    page?: number;
    limit?: number;
}) {
    const { status, page = 1, limit = 20 } = filters;
    const query: Record<string, unknown> = {};
    if (status) query.status = status;

    const skip = (page - 1) * limit;
    const [payments, total] = await Promise.all([
        Payment.find(query)
            .populate('userId', 'email profile')
            .populate('appointmentId')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),
        Payment.countDocuments(query),
    ]);

    const totalRevenue = await Payment.aggregate([
        { $match: { status: 'COMPLETED' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    return {
        payments,
        totalRevenue: totalRevenue[0]?.total || 0,
        meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
}

// ─── AI Monitoring ───
export async function listAIConversations(filters: {
    type?: string;
    page?: number;
    limit?: number;
}) {
    const { type, page = 1, limit = 20 } = filters;
    const query: Record<string, unknown> = {};
    if (type) query.type = type;

    const skip = (page - 1) * limit;
    const [conversations, total] = await Promise.all([
        AIConversation.find(query)
            .populate('userId', 'email profile')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),
        AIConversation.countDocuments(query),
    ]);

    return {
        conversations,
        meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
}

// ─── Reports ───
export async function getDoctorReport() {
    const doctors = await Doctor.find()
        .populate('userId', 'email profile')
        .sort({ totalConsultations: -1 })
        .limit(20)
        .lean();

    return doctors;
}

// ─── Audit Logs ───
export async function listAuditLogs(filters: {
    resource?: string;
    action?: string;
    page?: number;
    limit?: number;
}) {
    const { resource, action, page = 1, limit = 50 } = filters;
    const query: Record<string, unknown> = {};
    if (resource) query.resource = resource;
    if (action) query.action = { $regex: action, $options: 'i' };

    const skip = (page - 1) * limit;
    const [logs, total] = await Promise.all([
        AuditLog.find(query)
            .populate('userId', 'email profile')
            .sort({ timestamp: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),
        AuditLog.countDocuments(query),
    ]);

    return {
        logs,
        meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
}