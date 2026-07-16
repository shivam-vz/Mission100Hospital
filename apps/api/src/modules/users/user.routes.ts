// ═══════════════════════════════════════════════════
// Mission100 — User Routes (with FCM token support)
// ═══════════════════════════════════════════════════

import { Router } from 'express';
import * as userController from './user.controller';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { updateProfileSchema, medicalHistorySchema, allergySchema, medicationSchema } from '@mission100/validation';
import * as firebaseService from '../../services/firebase.service';
import { User, Notification } from '../../models';

const router = Router();

// Profile
router.get('/profile', authenticate, userController.getProfile);
router.put('/profile', authenticate, validate(updateProfileSchema), userController.updateProfile);
router.put('/avatar', authenticate, userController.updateAvatar);

// Medical History
router.get('/medical-history', authenticate, userController.getMedicalHistory);
router.get('/medical-history/:id/file', authenticate, userController.getMedicalHistoryFile);
router.post('/medical-history', authenticate, validate(medicalHistorySchema), userController.addMedicalHistory);
router.delete('/medical-history/:id', authenticate, userController.deleteMedicalHistory);

// Allergies
router.get('/allergies', authenticate, userController.getAllergies);
router.post('/allergies', authenticate, validate(allergySchema), userController.addAllergy);
router.delete('/allergies/:id', authenticate, userController.deleteAllergy);

// Medications
router.get('/medications', authenticate, userController.getMedications);
router.post('/medications', authenticate, validate(medicationSchema), userController.addMedication);
router.put('/medications/:id', authenticate, userController.updateMedication);
router.delete('/medications/:id', authenticate, userController.deleteMedication);

// Dashboard
router.get('/dashboard', authenticate, userController.getDashboard);

// ─── FCM Token Registration ───
router.post('/fcm-token', authenticate, async (req, res, next) => {
    try {
        const { fcmToken, platform } = req.body;

        if (!fcmToken) {
            res.status(400).json({ success: false, error: 'fcmToken is required.' });
            return;
        }

        // Validate token format (basic check)
        if (typeof fcmToken !== 'string' || fcmToken.length < 50) {
            res.status(400).json({ success: false, error: 'Invalid FCM token format.' });
            return;
        }

        // Validate with Firebase (dry-run)
        const isValid = await firebaseService.validateFcmToken(fcmToken);
        if (!isValid) {
            res.status(400).json({ success: false, error: 'FCM token validation failed.' });
            return;
        }

        await User.findByIdAndUpdate(req.user!.id, {
            fcmToken,
        });

        res.json({
            success: true,
            message: 'FCM token registered successfully.',
            data: { platform: platform || 'unknown' },
        });
    } catch (error) {
        next(error);
    }
});

// ─── FCM Token Unregister ───
router.delete('/fcm-token', authenticate, async (req, res, next) => {
    try {
        await User.findByIdAndUpdate(req.user!.id, {
            $unset: { fcmToken: '' },
        });

        res.json({ success: true, message: 'FCM token unregistered.' });
    } catch (error) {
        next(error);
    }
});

// ─── Test Push Notification ───
router.post('/test-push', authenticate, async (req, res, next) => {
    try {
        const { title = 'Test Notification', body = 'This is a test from Mission100!' } = req.body;

        const result = await firebaseService.sendPushToUser(req.user!.id, {
            title,
            body,
            payload: { type: 'TEST', timestamp: String(Date.now()) },
        });

        // Also store in-app
        await Notification.create({
            userId: req.user!.id,
            title,
            body,
            type: 'SYSTEM' as const,
            channel: 'PUSH' as const,
        });

        res.json({
            success: result.success,
            data: result,
            message: result.success ? 'Push sent successfully.' : 'Push failed.',
        });
    } catch (error) {
        next(error);
    }
});

export default router;
