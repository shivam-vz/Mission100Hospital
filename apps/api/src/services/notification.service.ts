// ═══════════════════════════════════════════════════
// Mission100 — Notification Service (with Firebase Push)
// ═══════════════════════════════════════════════════

import { Notification, User } from '../models';
import * as firebaseService from './firebase.service';

// ─── Get Notifications ───
export async function getNotifications(userId: string, unreadOnly?: boolean) {
    const query: Record<string, unknown> = { userId };
    if (unreadOnly) query.isRead = false;

    const notifications = await Notification.find(query)
        .sort({ sentAt: -1 })
        .limit(50)
        .lean();

    const unreadCount = await Notification.countDocuments({
        userId,
        isRead: false,
    });

    return { notifications, unreadCount };
}

// ─── Mark as Read ───
export async function markAsRead(notificationId: string) {
    await Notification.updateOne({ _id: notificationId }, { isRead: true });
}

// ─── Mark All as Read ───
export async function markAllAsRead(userId: string) {
    await Notification.updateMany(
        { userId, isRead: false },
        { isRead: true }
    );
}

// ─── Create Notification (In-App) ───
export async function createNotification(data: {
    userId: string;
    title: string;
    body: string;
    type?: string;
    channel?: string;
    data?: Record<string, unknown>;
}) {
    const notification = await Notification.create(data);
    return notification.toObject();
}

// ─── Create Notification + Push ───
export async function notifyUser(data: {
    userId: string;
    title: string;
    body: string;
    type?: string;
    data?: Record<string, unknown>;
}) {
    // Create in-app notification
    const notification = await Notification.create({
        ...data,
        channel: 'PUSH',
    });

    // Send Firebase push
    await firebaseService.sendPushToUser(data.userId, {
        title: data.title,
        body: data.body,
        payload: data.data,
    });

    return notification.toObject();
}

// ─── Send Notification to All Active Users ───
export async function sendNotificationToAll(data: {
    title: string;
    body: string;
    type?: string;
    channel?: string;
    data?: Record<string, unknown>;
}) {
    const users = await User.find({ isActive: true }).select('_id').lean();
    const notifications = users.map(u => ({
        userId: u._id,
        title: data.title,
        body: data.body,
        type: data.type,
        channel: data.channel,
        data: data.data,
    }));

    await Notification.insertMany(notifications);

    // Send push to all
    if (data.channel === 'PUSH') {
        const userIds = users.map(u => u._id.toString());
        await firebaseService.sendPushToUsers(userIds, {
            title: data.title,
            body: data.body,
            payload: data.data,
        });
    }

    return users.length;
}