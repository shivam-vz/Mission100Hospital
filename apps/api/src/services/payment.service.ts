// ═══════════════════════════════════════════════════
// Mission100 — Payment Service
// Encapsulates all Mongoose payment operations
// ═══════════════════════════════════════════════════

import { Payment, Appointment } from '../models';

// ─── Create Payment ───
export async function createPayment(data: {
    userId: string;
    appointmentId: string;
    amount: number;
    currency?: string;
    status?: string;
    razorpayOrderId?: string;
}) {
    const payment = await Payment.create({
        ...data,
        currency: data.currency || 'INR',
        status: data.status || 'PENDING',
    });
    return payment.toObject();
}

// ─── Verify & Update Payment ───
export async function verifyPayment(razorpayOrderId: string, data: {
    razorpayPaymentId: string;
    razorpaySignature?: string;
}) {
    const payment = await Payment.findOneAndUpdate(
        { razorpayOrderId },
        {
            status: 'COMPLETED',
            razorpayPaymentId: data.razorpayPaymentId,
            razorpaySignature: data.razorpaySignature,
        },
        { new: true }
    ).lean();

    // Confirm appointment
    if (payment?.appointmentId) {
        await Appointment.findByIdAndUpdate(payment.appointmentId, {
            status: 'CONFIRMED',
        });
    }

    return payment;
}

// ─── Get Payment History ───
export async function getPaymentHistory(userId: string) {
    const payments = await Payment.find({ userId })
        .sort({ createdAt: -1 })
        .limit(50)
        .lean();
    return payments;
}

// ─── Get Payment by ID ───
export async function getPaymentById(paymentId: string) {
    const payment = await Payment.findById(paymentId).lean();
    return payment;
}

// ─── Refund Payment ───
export async function refundPayment(appointmentId: string, reason?: string) {
    const payment = await Payment.findOne({ appointmentId });
    if (!payment) return null;

    if (payment.status === 'COMPLETED') {
        await Payment.updateOne(
            { _id: payment._id },
            {
                status: 'REFUNDED',
                refundAmount: payment.amount,
                refundReason: reason,
            }
        );
    }

    return payment;
}

// ─── Aggregate Revenue ───
export async function aggregateRevenue(query: Record<string, unknown>) {
    const result = await Payment.aggregate([
        { $match: { status: 'COMPLETED', ...query } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    return result[0]?.total || 0;
}

// ─── Revenue by Month ───
export async function getRevenueByMonth(since: Date) {
    const payments = await Payment.find({
        status: 'COMPLETED',
        createdAt: { $gte: since },
    }).select('amount createdAt').sort({ createdAt: 1 }).lean();

    const monthlyData: Record<string, number> = {};
    payments.forEach(p => {
        const key = `${p.createdAt.getFullYear()}-${String(p.createdAt.getMonth() + 1).padStart(2, '0')}`;
        monthlyData[key] = (monthlyData[key] || 0) + p.amount;
    });

    return Object.entries(monthlyData).map(([month, revenue]) => ({ month, revenue }));
}