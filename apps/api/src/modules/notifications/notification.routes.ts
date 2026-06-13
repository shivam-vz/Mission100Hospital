// ═══════════════════════════════════════════════════
// Mission100 — Notification Routes (with Firebase Push)
// ═══════════════════════════════════════════════════

import { Router, Request, Response, NextFunction } from 'express';
import { authenticate } from '../../middleware/auth';
import { requireAdmin } from '../../middleware/rbac';
import { Notification, User } from '../../models';
import * as firebaseService from '../../services/firebase.service';

const router = Router();

// ─── Get User Notifications ───
router.get('/', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const unreadOnly = req.query.unread === 'true';

    const query: Record<string, unknown> = { userId };
    if (unreadOnly) query.isRead = false;

    const notifications = await Notification.find(query)
      .sort({ sentAt: -1 })
      .limit(50)
      .lean();

    const unreadCount = await Notification.countDocuments({ userId, isRead: false });

    res.json({
      success: true,
      data: { notifications, unreadCount },
    });
  } catch (error) {
    next(error);
  }
});

// ─── Mark as Read ───
router.patch('/:id/read', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user!.id },
      { isRead: true },
      { new: true }
    );
    res.json({ success: true, data: notification });
  } catch (error) {
    next(error);
  }
});

// ─── Mark All as Read ───
router.patch('/read-all', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    await Notification.updateMany(
      { userId: req.user!.id, isRead: false },
      { isRead: true }
    );
    res.json({ success: true, message: 'All notifications marked as read.' });
  } catch (error) {
    next(error);
  }
});

// ─── Register FCM Token ───
router.post('/register-token', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { fcmToken, platform } = req.body;

    if (!fcmToken || typeof fcmToken !== 'string') {
      res.status(400).json({ success: false, error: 'FCM token is required.' });
      return;
    }

    // Validate the token (dry-run in production, skip in dev mode without Firebase)
    const isValid = await firebaseService.validateFcmToken(fcmToken);
    if (!isValid) {
      res.status(400).json({ success: false, error: 'Invalid FCM token.' });
      return;
    }

    // Store the token
    await User.findByIdAndUpdate(req.user!.id, {
      fcmToken,
    });

    res.json({ success: true, message: 'FCM token registered successfully.', data: { platform } });
  } catch (error) {
    next(error);
  }
});

// ─── Unregister FCM Token (Logout) ───
router.delete('/register-token', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    await User.findByIdAndUpdate(req.user!.id, {
      $unset: { fcmToken: '' },
    });

    res.json({ success: true, message: 'FCM token unregistered.' });
  } catch (error) {
    next(error);
  }
});

// ─── Send Test Push (Dev Only) ───
router.post('/test-push', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title = 'Test Notification', body = 'This is a test push notification!' } = req.body;

    const result = await firebaseService.sendPushToUser(req.user!.id, {
      title,
      body,
      payload: { type: 'TEST', timestamp: String(Date.now()) },
    });

    // Also store in-app notification
    await Notification.create({
      userId: req.user!.id,
      title,
      body,
      type: 'SYSTEM' as const,
      channel: 'PUSH' as const,
      data: { via: 'test_push' },
    });

    res.json({ success: result.success, data: result, message: `Push sent: ${result.success ? 'OK' : 'Failed'}` });
  } catch (error) {
    next(error);
  }
});

// ─── Send Notification (Admin/System) → with Push + In-App ───
router.post('/send', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId, title, body, type = 'SYSTEM', channel = 'PUSH', data: payload, sendToAll } = req.body;

    if (sendToAll) {
      // Requires admin
      if (req.user!.role !== 'ADMIN' && req.user!.role !== 'SUPER_ADMIN') {
        res.status(403).json({ success: false, error: 'Only admins can send broadcast notifications.' });
        return;
      }

      // Store in-app notifications for all active users
      const users = await User.find({ isActive: true }).select('_id').lean();
      const notifications = users.map((u) => ({
        userId: u._id,
        title,
        body,
        type,
        channel: 'PUSH' as const,
        data: payload,
      }));
      await Notification.insertMany(notifications);

      // Send Firebase push to all
      const pushResult = await firebaseService.sendPushToAll({ title, body, payload });

      res.status(201).json({
        success: true,
        message: `Notification sent to ${users.length} users. Push: ${pushResult.successCount} delivered, ${pushResult.failureCount} failed.`,
        data: { inAppCount: users.length, ...pushResult },
      });
      return;
    }

    if (userId) {
      // Single user notification
      await Notification.create({
        userId,
        title,
        body,
        type,
        channel,
        data: payload,
      });

      // Send push if channel is PUSH
      if (channel === 'PUSH') {
        await firebaseService.sendPushToUser(userId, { title, body, payload });
      }

      res.status(201).json({ success: true, message: 'Notification sent.' });
      return;
    }

    res.status(400).json({ success: false, error: 'Either userId or sendToAll must be specified.' });
  } catch (error) {
    next(error);
  }
});

// ─── Create Global Notification (Admin) ───
router.post('/global', authenticate, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, message, type = 'SYSTEM', role } = req.body;

    const query: Record<string, unknown> = { isActive: true };
    if (role) query.role = role;

    const users = await User.find(query).select('_id').lean();

    const notifications = users.map((u) => ({
      userId: u._id,
      title,
      body: message,
      type,
      channel: 'IN_APP' as const,
    }));

    await Notification.insertMany(notifications);

    // Also send push to all matching users
    const userIds = users.map(u => u._id.toString());
    const pushResult = await firebaseService.sendPushToUsers(userIds, {
      title,
      body: message,
      payload: { type, role: role || 'ALL' },
    });

    res.status(201).json({
      success: true,
      message: `Notification sent to ${users.length} users. Push: ${pushResult.successCount} delivered.`,
      data: { inAppCount: users.length, ...pushResult },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
