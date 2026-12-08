// ═══════════════════════════════════════════════════
// Mission100 — Payment Mongoose Model
// Collection: payments
// ═══════════════════════════════════════════════════

import { Schema, model } from 'mongoose';

const PaymentSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    appointmentId: { type: Schema.Types.ObjectId, ref: 'Appointment', sparse: true, unique: true },
    planName: { type: String, maxlength: 100 },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'INR', maxlength: 3 },
    status: {
        type: String, enum: ['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED',
            'REFUNDED', 'PARTIALLY_REFUNDED'],
        default: 'PENDING', required: true
    },
    method: { type: String, enum: ['UPI', 'CREDIT_CARD', 'DEBIT_CARD', 'NET_BANKING', 'WALLET'] },
    razorpayOrderId: { type: String, sparse: true, unique: true },
    razorpayPaymentId: { type: String, sparse: true, unique: true },
    razorpaySignature: { type: String },
    invoiceUrl: { type: String },
    refundAmount: { type: Number, min: 0 },
    refundReason: { type: String, maxlength: 500 },
}, {
    timestamps: true,
    collection: 'payments',
});

// ─── Indexes ───
PaymentSchema.index({ userId: 1, createdAt: -1 });
PaymentSchema.index({ appointmentId: 1 }, { sparse: true, unique: true });
PaymentSchema.index({ status: 1 });
PaymentSchema.index({ razorpayOrderId: 1 }, { sparse: true, unique: true });
PaymentSchema.index({ createdAt: -1 });

export const Payment = model('Payment', PaymentSchema);