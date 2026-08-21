// ═══════════════════════════════════════════════════
// Mission100 — Firebase Push Notification Service
// Uses Firebase Admin SDK v14+ (modular API) for FCM push notifications
// ═══════════════════════════════════════════════════

import { initializeApp, cert } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';
import type { Message, MulticastMessage } from 'firebase-admin/messaging';
import { getAuth } from 'firebase-admin/auth';
import { env } from '../config';
import logger from '../config/logger';
import { User } from '../models';

// ─── Initialize Firebase Admin SDK ───
let firebaseInitialized = false;

export function initializeFirebase(): boolean {
    if (firebaseInitialized) return true;

    if (!env.firebaseProjectId || !env.firebasePrivateKey || !env.firebaseClientEmail) {
        logger.warn('⚠️  Firebase Admin SDK not configured. Push notifications disabled.');
        logger.warn('   Set FIREBASE_PROJECT_ID, FIREBASE_PRIVATE_KEY, and FIREBASE_CLIENT_EMAIL in .env');
        return false;
    }

    try {
        initializeApp({
            credential: cert({
                projectId: env.firebaseProjectId,
                privateKey: env.firebasePrivateKey.replace(/\\n/g, '\n'),
                clientEmail: env.firebaseClientEmail,
            }),
        });
        firebaseInitialized = true;
        logger.info('🔥 Firebase Admin SDK initialized successfully');
        return true;
    } catch (error) {
        logger.error('❌ Failed to initialize Firebase Admin SDK:', error);
        return false;
    }
}

// ─── Send Push Notification to a Single Device ───
export async function sendPushNotification(data: {
    fcmToken: string;
    title: string;
    body: string;
    payload?: Record<string, unknown>;
}): Promise<{ success: boolean; messageId?: string; error?: string }> {
    if (!firebaseInitialized && !initializeFirebase()) {
        logger.info('📱 [MOCK PUSH]', data.title, '→', data.body.substring(0, 50));
        return { success: true, messageId: 'mock-' + Date.now() };
    }

    try {
        const message: Message = {
            token: data.fcmToken,
            notification: {
                title: data.title,
                body: data.body,
            },
            data: data.payload ? Object.fromEntries(
                Object.entries(data.payload).map(([k, v]) => [k, String(v)])
            ) : undefined,
            android: {
                priority: 'high',
                notification: {
                    channelId: 'mission100_push',
                    sound: 'default',
                    priority: 'high' as const,
                    clickAction: 'FLUTTER_NOTIFICATION_CLICK',
                },
            },
            apns: {
                payload: {
                    aps: {
                        sound: 'default',
                        badge: 1,
                        'mutable-content': 1,
                    },
                },
            },
        };

        const response = await getMessaging().send(message);
        logger.info(`📱 Push notification sent: ${response} → ${data.title}`);
        return { success: true, messageId: response };
    } catch (error: any) {
        logger.error('❌ Push notification failed:', error.message);
        return { success: false, error: error.message };
    }
}

// ─── Send Push Notification to a User ───
export async function sendPushToUser(userId: string, data: {
    title: string;
    body: string;
    payload?: Record<string, unknown>;
}): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
        const user = await User.findById(userId).select('fcmToken').lean();
        if (!user || !user.fcmToken) {
            logger.info(`📱 User ${userId} has no FCM token — skipping push`);
            return { success: false, error: 'No FCM token registered' };
        }

        return sendPushNotification({
            fcmToken: user.fcmToken,
            ...data,
        });
    } catch (error: any) {
        logger.error('❌ Error sending push to user:', error.message);
        return { success: false, error: error.message };
    }
}

// ─── Send Push to Multiple Users ───
export async function sendPushToUsers(userIds: string[], data: {
    title: string;
    body: string;
    payload?: Record<string, unknown>;
}): Promise<{ successCount: number; failureCount: number }> {
    const users = await User.find({ _id: { $in: userIds }, fcmToken: { $ne: null } })
        .select('fcmToken')
        .lean();

    const tokens = users.map(u => u.fcmToken).filter(Boolean) as string[];

    if (tokens.length === 0) {
        return { successCount: 0, failureCount: userIds.length };
    }

    if (!firebaseInitialized && !initializeFirebase()) {
        logger.info(`📱 [MOCK PUSH] Multicast to ${tokens.length} devices: "${data.title}"`);
        return { successCount: tokens.length, failureCount: 0 };
    }

    try {
        const message: MulticastMessage = {
            tokens,
            notification: {
                title: data.title,
                body: data.body,
            },
            data: data.payload ? Object.fromEntries(
                Object.entries(data.payload).map(([k, v]) => [k, String(v)])
            ) : undefined,
            android: {
                priority: 'high',
                notification: {
                    channelId: 'mission100_push',
                    sound: 'default',
                    priority: 'high' as const,
                },
            },
            apns: {
                payload: {
                    aps: {
                        sound: 'default',
                        badge: 1,
                    },
                },
            },
        };

        const response = await getMessaging().sendEachForMulticast(message);
        const successCount = response.successCount;
        const failureCount = response.failureCount;

        logger.info(`📱 Multicast push: ${successCount} ok, ${failureCount} failed → "${data.title}"`);
        return { successCount, failureCount };
    } catch (error: any) {
        logger.error('❌ Multicast push failed:', error.message);
        return { successCount: 0, failureCount: tokens.length };
    }
}

// ─── Send Push to All Users ───
export async function sendPushToAll(data: {
    title: string;
    body: string;
    payload?: Record<string, unknown>;
}): Promise<{ successCount: number; failureCount: number }> {
    const users = await User.find({ isActive: true, fcmToken: { $ne: null } })
        .select('fcmToken')
        .lean();

    const tokens = users.map(u => u.fcmToken).filter(Boolean) as string[];

    if (tokens.length === 0) {
        logger.info('📱 No users with FCM tokens registered');
        return { successCount: 0, failureCount: 0 };
    }

    // Firebase max tokens per multicast is 500 — send in batches
    const batchSize = 500;
    let totalSuccess = 0;
    let totalFailure = 0;

    for (let i = 0; i < tokens.length; i += batchSize) {
        const batch = tokens.slice(i, i + batchSize);

        if (!firebaseInitialized && !initializeFirebase()) {
            totalSuccess += batch.length;
            continue;
        }

        try {
            const message: MulticastMessage = {
                tokens: batch,
                notification: {
                    title: data.title,
                    body: data.body,
                },
                data: data.payload ? Object.fromEntries(
                    Object.entries(data.payload).map(([k, v]) => [k, String(v)])
                ) : undefined,
                android: {
                    priority: 'high',
                    notification: {
                        channelId: 'mission100_push',
                        sound: 'default',
                        priority: 'high' as const,
                    },
                },
                apns: {
                    payload: {
                        aps: {
                            sound: 'default',
                            badge: 1,
                        },
                    },
                },
            };

            const response = await getMessaging().sendEachForMulticast(message);
            totalSuccess += response.successCount;
            totalFailure += response.failureCount;
        } catch (error: any) {
            logger.error(`❌ Batch multicast failed:`, error.message);
            totalFailure += batch.length;
        }
    }

    logger.info(`📱 Broadcast push: ${totalSuccess} ok, ${totalFailure} failed → "${data.title}"`);
    return { successCount: totalSuccess, failureCount: totalFailure };
}

// ─── Validate FCM Token ───
export async function validateFcmToken(fcmToken: string): Promise<boolean> {
    if (!firebaseInitialized && !initializeFirebase()) {
        return true; // Skip validation in dev mode without Firebase
    }

    try {
        // Send a dry-run message to validate the token
        await getMessaging().send(
            {
                token: fcmToken,
                data: { _validate: 'true' },
                android: { priority: 'normal' },
            },
            true, // dryRun
        );
        return true;
    } catch {
        return false;
    }
}

// ─── Cleanup invalid FCM tokens ───
export async function cleanupInvalidTokens(userIds: string[]): Promise<void> {
    await User.updateMany(
        { _id: { $in: userIds } },
        { $unset: { fcmToken: '' } }
    );
    logger.info(`🧹 Cleaned up FCM tokens for ${userIds.length} users`);
}

// ─── Verify Firebase Auth Token (Phone) ───
export async function verifyFirebaseAuthToken(idToken: string) {
    if (!firebaseInitialized && !initializeFirebase()) {
        throw new Error('Firebase Admin SDK not initialized');
    }
    
    try {
        const decodedToken = await getAuth().verifyIdToken(idToken);
        return decodedToken;
    } catch (error: any) {
        logger.error('❌ Error verifying Firebase auth token:', error.message);
        throw error;
    }
}