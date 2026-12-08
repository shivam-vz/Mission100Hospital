// ═══════════════════════════════════════════════════
// Mission100 — Payment Routes (Razorpay Test Mode)
// ═══════════════════════════════════════════════════

import { Router, Request, Response, NextFunction } from 'express';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { createPaymentSchema, verifyPaymentSchema } from '@mission100/validation';
import { env } from '../../config';
import { Payment, Appointment } from '../../models';
import crypto from 'crypto';
import logger from '../../config/logger';
import * as firebaseService from '../../services/firebase.service';
import Razorpay from 'razorpay';

const router = Router();

// ─── Create Order (Razorpay) ───
router.post('/create-order', authenticate, validate(createPaymentSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { appointmentId, amount, currency = 'INR' } = req.body;

    // ─── Razorpay Test Mode ───
    // Uses test keys from .env: RAZORPAY_KEY_ID=rzp_test_xxx, RAZORPAY_KEY_SECRET=xxx
    // Falls back to mock orders only when keys are missing (local dev without Razorpay)
    let razorpayOrderId = '';
    let razorpayOrder: any = null;

    if (env.razorpayKeyId && env.razorpayKeySecret) {
      try {
        const rzp = new Razorpay({
          key_id: env.razorpayKeyId,
          key_secret: env.razorpayKeySecret,
        });

        razorpayOrder = await rzp.orders.create({
          amount: Math.round(amount * 100), // Razorpay uses paise
          currency,
          receipt: `apt_${appointmentId.slice(0, 12)}`,
          notes: {
            appointmentId,
            userId: req.user!.id,
          },
        });

        razorpayOrderId = razorpayOrder.id;
        logger.info(`✅ Razorpay order created: ${razorpayOrderId} for ₹${amount}`);
      } catch (error: any) {
        const errMsg = error?.error?.description || error?.message || JSON.stringify(error);
        logger.error(`Razorpay order creation failed: ${errMsg}`);
        // Fallback to mock for dev without proper network
        if (env.nodeEnv === 'development') {
          razorpayOrderId = `mock_order_${Date.now()}`;
          logger.warn(`⚠️  Falling back to mock order: ${razorpayOrderId}`);
        } else {
          res.status(502).json({ success: false, error: 'Payment gateway unavailable.' });
          return;
        }
      }
    } else {
      // No Razorpay keys configured — use mock
      razorpayOrderId = `mock_order_${Date.now()}`;
      logger.info(`⚠️  Mock order created: ${razorpayOrderId} (Razorpay keys not configured)`);
    }

    const payment = await Payment.create({
      userId: req.user!.id,
      appointmentId,
      amount,
      currency,
      status: 'PENDING',
      razorpayOrderId,
    });

    res.status(201).json({
      success: true,
      data: {
        payment,
        razorpayOrderId,
        keyId: env.razorpayKeyId,
        razorpayKeyId: env.razorpayKeyId,
        amount: Math.round(amount * 100),
        currency,
        prefill: {
          email: req.user!.email,
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

// ─── Verify Payment (Client-side verification) ───
router.post('/verify', authenticate, validate(verifyPaymentSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

    // Verify signature using Razorpay secret
    // Skip signature check for mock orders (development/fallback mode)
    const isMockOrder = razorpayOrderId?.startsWith('mock_order_');
    if (env.razorpayKeySecret && !isMockOrder) {
      const body = razorpayOrderId + '|' + razorpayPaymentId;
      const expectedSignature = crypto
        .createHmac('sha256', env.razorpayKeySecret)
        .update(body)
        .digest('hex');

      if (expectedSignature !== razorpaySignature) {
        logger.warn(`❌ Signature mismatch for order ${razorpayOrderId}`);
        logger.warn(`Expected: ${expectedSignature}, Got: ${razorpaySignature}`);
        res.status(400).json({ success: false, error: 'Payment verification failed. Invalid signature.' });
        return;
      }
    }

    const payment = await Payment.findOneAndUpdate(
      { razorpayOrderId },
      {
        status: 'COMPLETED',
        razorpayPaymentId,
        razorpaySignature,
        method: 'UPI', // Default, can be updated via webhook
      },
      { new: true }
    );

    if (!payment) {
      res.status(404).json({ success: false, error: 'Payment not found.' });
      return;
    }

    // Confirm the appointment
    if (payment.appointmentId) {
      await Appointment.findByIdAndUpdate(payment.appointmentId, { status: 'CONFIRMED' });
    }

    // Send push notification for payment confirmation
    try {
      await firebaseService.sendPushToUser(req.user!.id, {
        title: 'Payment Confirmed',
        body: `Your payment of ₹${payment.amount} has been confirmed. Appointment is now booked.`,
        payload: {
          type: 'PAYMENT_CONFIRMATION',
          paymentId: payment._id.toString(),
          appointmentId: payment.appointmentId?.toString() || '',
        },
      });
    } catch (pushErr) {
      logger.warn('Failed to send payment push notification:', pushErr);
    }

    logger.info(`✅ Payment verified: ${razorpayPaymentId} for order ${razorpayOrderId}`);
    res.json({ success: true, data: payment, message: 'Payment verified successfully.' });
  } catch (error) {
    next(error);
  }
});

import { createSubscriptionPaymentSchema, verifySubscriptionPaymentSchema } from '@mission100/validation';

// ─── Create Subscription Order (Razorpay) ───
router.post('/create-subscription-order', authenticate, validate(createSubscriptionPaymentSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { planName, amount, currency = 'INR' } = req.body;

    let razorpayOrderId = '';
    let razorpayOrder: any = null;

    if (env.razorpayKeyId && env.razorpayKeySecret) {
      try {
        const rzp = new Razorpay({
          key_id: env.razorpayKeyId,
          key_secret: env.razorpayKeySecret,
        });

        razorpayOrder = await rzp.orders.create({
          amount: Math.round(amount * 100), // Razorpay uses paise
          currency,
          receipt: `sub_${Date.now().toString().slice(-8)}`,
          notes: {
            planName,
            userId: req.user!.id,
          },
        });

        razorpayOrderId = razorpayOrder.id;
        logger.info(`✅ Razorpay subscription order created: ${razorpayOrderId} for ₹${amount}`);
      } catch (error: any) {
        const errMsg = error?.error?.description || error?.message || JSON.stringify(error);
        logger.error(`Razorpay subscription order creation failed: ${errMsg}`);
        if (env.nodeEnv === 'development') {
          razorpayOrderId = `mock_order_${Date.now()}`;
          logger.warn(`⚠️  Falling back to mock order: ${razorpayOrderId}`);
        } else {
          res.status(502).json({ success: false, error: 'Payment gateway unavailable.' });
          return;
        }
      }
    } else {
      razorpayOrderId = `mock_order_${Date.now()}`;
      logger.info(`⚠️  Mock subscription order created: ${razorpayOrderId}`);
    }

    const payment = await Payment.create({
      userId: req.user!.id,
      planName,
      amount,
      currency,
      status: 'PENDING',
      razorpayOrderId,
    });

    res.status(201).json({
      success: true,
      data: {
        payment,
        razorpayOrderId,
        keyId: env.razorpayKeyId,
        razorpayKeyId: env.razorpayKeyId,
        amount: Math.round(amount * 100),
        currency,
        prefill: {
          email: req.user!.email,
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

// ─── Verify Subscription Payment ───
router.post('/verify-subscription', authenticate, validate(verifySubscriptionPaymentSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

    const isMockSubOrder = razorpayOrderId?.startsWith('mock_order_');
    if (env.razorpayKeySecret && !isMockSubOrder) {
      const body = razorpayOrderId + '|' + razorpayPaymentId;
      const expectedSignature = crypto
        .createHmac('sha256', env.razorpayKeySecret)
        .update(body)
        .digest('hex');

      if (expectedSignature !== razorpaySignature) {
        logger.warn(`❌ Subscription signature mismatch for order ${razorpayOrderId}`);
        logger.warn(`Expected: ${expectedSignature}, Got: ${razorpaySignature}`);
        res.status(400).json({ success: false, error: 'Payment verification failed. Invalid signature.' });
        return;
      }
    }

    const payment = await Payment.findOneAndUpdate(
      { razorpayOrderId },
      {
        status: 'COMPLETED',
        razorpayPaymentId,
        razorpaySignature,
        method: 'UPI',
      },
      { new: true }
    );

    if (!payment) {
      res.status(404).json({ success: false, error: 'Payment not found.' });
      return;
    }

    try {
      await firebaseService.sendPushToUser(req.user!.id, {
        title: 'Subscription Activated',
        body: `Your payment of ₹${payment.amount} has been confirmed. Your ${payment.planName} is now active.`,
        payload: {
          type: 'SUBSCRIPTION_ACTIVATION',
          paymentId: payment._id.toString(),
        },
      });
    } catch (pushErr) {
      logger.warn('Failed to send subscription push notification:', pushErr);
    }

    logger.info(`✅ Subscription payment verified: ${razorpayPaymentId} for order ${razorpayOrderId}`);
    res.json({ success: true, data: payment, message: 'Subscription payment verified successfully.' });
  } catch (error) {
    next(error);
  }
});

// ─── Razorpay Webhook (Server-side confirmation) ───
// This endpoint receives real-time payment events from Razorpay
// URL: https://api.mission100.health/payments/webhook
router.post('/webhook', async (req: Request, res: Response, _next: NextFunction) => {
  try {
    // Verify webhook signature
    const webhookSignature = req.headers['x-razorpay-signature'] as string;
    const webhookSecret = env.razorpayWebhookSecret;

    if (webhookSecret && webhookSignature) {
      const expectedSignature = crypto
        .createHmac('sha256', webhookSecret)
        .update(JSON.stringify(req.body))
        .digest('hex');

      if (expectedSignature !== webhookSignature) {
        logger.warn('❌ Webhook signature verification failed');
        res.status(400).json({ success: false, error: 'Invalid signature.' });
        return;
      }
    }

    const event = req.body.event;
    const payload = req.body.payload;
    const paymentEntity = payload?.payment?.entity;
    const orderEntity = payload?.order?.entity;

    logger.info(`📩 Razorpay Webhook: ${event}`);

    switch (event) {
      case 'payment.captured': {
        if (orderEntity?.id && paymentEntity?.id) {
          const payment = await Payment.findOneAndUpdate(
            { razorpayOrderId: orderEntity.id },
            {
              status: 'COMPLETED',
              razorpayPaymentId: paymentEntity.id,
              method: paymentEntity.method?.toUpperCase() || 'UPI',
            },
            { new: true }
          );

          if (payment?.appointmentId) {
            await Appointment.findByIdAndUpdate(payment.appointmentId, {
              status: 'CONFIRMED',
            });

            // Send push notification
            try {
              await firebaseService.sendPushToUser(payment.userId.toString(), {
                title: 'Payment Successful ✅',
                body: `Your payment of ₹${(paymentEntity.amount / 100).toFixed(0)} has been processed.`,
                payload: {
                  type: 'PAYMENT_CONFIRMATION',
                  paymentId: payment._id.toString(),
                  appointmentId: payment.appointmentId.toString(),
                },
              });
            } catch (e) {
              logger.warn('Push notification failed:', e);
            }
          }

          logger.info(`💰 Payment captured via webhook: ${paymentEntity.id}`);
        }
        break;
      }

      case 'payment.failed': {
        if (orderEntity?.id) {
          await Payment.findOneAndUpdate(
            { razorpayOrderId: orderEntity.id },
            {
              status: 'FAILED',
              razorpayPaymentId: paymentEntity?.id,
            }
          );

          logger.warn(`❌ Payment failed via webhook: ${orderEntity.id}`);
        }
        break;
      }

      case 'refund.created': {
        const refundEntity = payload?.refund?.entity;
        if (refundEntity?.payment_id) {
          const payment = await Payment.findOne({
            razorpayPaymentId: refundEntity.payment_id,
          });

          if (payment) {
            await Payment.updateOne(
              { _id: payment._id },
              {
                status: refundEntity.amount === payment.amount ? 'REFUNDED' : 'PARTIALLY_REFUNDED',
                refundAmount: (refundEntity.amount || 0) / 100,
                refundReason: refundEntity.notes?.reason || 'Refund processed',
              }
            );

            logger.info(`💸 Refund processed: ${refundEntity.id}`);
          }
        }
        break;
      }

      default:
        logger.info(`📩 Unhandled webhook event: ${event}`);
    }

    // Always return 200 OK to acknowledge receipt
    res.json({ status: 'ok' });
  } catch (error) {
    logger.error('Webhook error:', error);
    // Still return 200 so Razorpay doesn't retry
    res.json({ status: 'error_acknowledged' });
  }
});

// ─── Get Payment History ───
router.get('/', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payments = await Payment.find({ userId: req.user!.id })
      .populate({
        path: 'appointmentId',
        populate: { path: 'doctorId', populate: { path: 'userId', select: 'profile email' } },
      })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    res.json({ success: true, data: payments });
  } catch (error) {
    next(error);
  }
});

// ─── Get Payment by ID ───
router.get('/:id', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate({
        path: 'appointmentId',
        populate: [
          { path: 'doctorId', populate: { path: 'userId', select: 'profile' } },
          { path: 'patientId', select: 'profile email' },
        ],
      })
      .lean();

    if (!payment) {
      res.status(404).json({ success: false, error: 'Payment not found.' });
      return;
    }

    res.json({ success: true, data: payment });
  } catch (error) {
    next(error);
  }
});

export default router;
