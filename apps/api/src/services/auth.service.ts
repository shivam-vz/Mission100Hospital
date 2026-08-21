// ═══════════════════════════════════════════════════
// Mission100 — Auth Service
// Encapsulates all Mongoose auth operations
// ═══════════════════════════════════════════════════

import bcrypt from 'bcryptjs';
import { User, OTPCode, RefreshToken } from '../models';
import { JwtPayload } from '../middleware/auth';
import { generateAccessToken, generateRefreshToken } from '../middleware/auth';
import { AppError } from '@mission100/utils';
import { env } from '../config/index';
import { OAuth2Client } from 'google-auth-library';
import { sendEmail } from './email.service';
import { verifyFirebaseAuthToken } from './firebase.service';

const googleClient = new OAuth2Client(env.googleClientId);

// ─── Register ───
export async function registerUser(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
    role?: string;
}) {
    const { email, password, firstName, lastName, phone, role = 'PATIENT' } = data;

    // Check if user already exists
    const existing = await User.findOne({
        $or: [{ email }, ...(phone ? [{ phone }] : [])],
    }).lean();
    if (existing) {
        throw new AppError(400, 'User with this email or phone already exists.');
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
        email,
        phone,
        passwordHash,
        role,
        isVerified: false,
        isActive: true,
        profile: { firstName, lastName, avatarUrl: '' },
        medicalHistory: [],
        allergies: [],
        medications: [],
    });

    const tokenPayload: JwtPayload = {
        id: user._id.toString(),
        email: user.email,
        role: user.role as JwtPayload['role'],
    };

    const refreshTokenStr = generateRefreshToken(tokenPayload);
    // Persist refresh token in DB
    await storeRefreshToken(user._id.toString(), refreshTokenStr);

    return {
        user: user.toObject(),
        accessToken: generateAccessToken(tokenPayload),
        refreshToken: refreshTokenStr,
    };
}

// ─── Login ───
export async function loginUser(data: { email: string; password: string }) {
    const { email, password } = data;

    const user = await User.findOne({ email, isActive: true }).lean();
    if (!user) {
        throw new AppError(400, 'Invalid email or password.');
    }

    if (!user.passwordHash) {
        throw new AppError(400, 'Please login with your social account or set a password.');
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
        throw new AppError(400, 'Invalid email or password.');
    }

    // Non-blocking background update for lastLoginAt
    User.updateOne({ _id: user._id }, { lastLoginAt: new Date() }).catch(() => {});

    const tokenPayload: JwtPayload = {
        id: user._id.toString(),
        email: user.email,
        role: user.role as JwtPayload['role'],
    };

    const refreshTokenStr = generateRefreshToken(tokenPayload);

    // Parallelize doctor lookup (if applicable) and refresh token DB persistence
    const doctorPromise = user.role === 'DOCTOR'
        ? require('../models').Doctor.findOne({ userId: user._id }).lean()
        : Promise.resolve(null);

    const storeTokenPromise = storeRefreshToken(user._id.toString(), refreshTokenStr);

    const [doctor] = await Promise.all([doctorPromise, storeTokenPromise]);

    return {
        user: { ...user, doctor },
        accessToken: generateAccessToken(tokenPayload),
        refreshToken: refreshTokenStr,
    };
}

// ─── Request OTP ───
export async function requestOTP(phone: string) {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    await OTPCode.create({
        phone,
        code: otp,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes
    });

    return { otp }; // In production, send via SMS and don't return OTP
}

// ─── Verify OTP ───
export async function verifyOTP(phone: string, otp: string) {
    const record = await OTPCode.findOne({
        phone,
        code: otp,
        expiresAt: { $gt: new Date() },
    }).lean();

    if (!record) {
        throw new AppError(400, 'Invalid or expired OTP.');
    }

    // Delete the OTP after successful verification
    await OTPCode.deleteOne({ _id: record._id });

    // Find or create user
    let user = await User.findOne({ phone }).lean();
    if (!user) {
        user = (await User.create({
            email: `${phone}@otp.mission100.health`,
            phone,
            role: 'PATIENT',
            isVerified: true,
            isActive: true,
            profile: { firstName: 'User', lastName: phone.slice(-4), avatarUrl: '' },
        })).toObject();
    } else {
        // Mark as verified
        await User.updateOne({ _id: user._id }, { isVerified: true });
    }

    const tokenPayload: JwtPayload = {
        id: user._id.toString(),
        email: user.email,
        role: user.role as JwtPayload['role'],
    };

    const refreshTokenStr = generateRefreshToken(tokenPayload);
    
    // Background execution to speed up response
    storeRefreshToken(user._id.toString(), refreshTokenStr).catch(() => {});
    User.updateOne({ _id: user._id }, { lastLoginAt: new Date() }).catch(() => {});

    return {
        user,
        accessToken: generateAccessToken(tokenPayload),
        refreshToken: refreshTokenStr,
    };
}

// ─── Google Login ───
export async function googleLogin(data: {
    credential: string;
}) {
    const { credential } = data;

    // Verify the Google ID token server-side
    const googlePayload = await verifyGoogleToken(credential);
    const { sub: googleId, email, given_name: firstName, family_name: lastName, picture: avatarUrl } = googlePayload;

    if (!googleId || !email) {
        throw new AppError(400, 'Invalid Google token: missing required claims.');
    }

    // Find existing user by googleId or email
    let user = await User.findOne({
        $or: [{ googleId }, { email }],
    }).lean();

    if (!user) {
        // Create new user
        user = (await User.create({
            email,
            googleId,
            role: 'PATIENT',
            isVerified: true, // Google accounts are pre-verified
            isActive: true,
            profile: {
                firstName: firstName || email.split('@')[0],
                lastName: lastName || 'User', // Fallback to 'User' to satisfy Mongoose validation
                avatarUrl: avatarUrl || '',
            },
        })).toObject();
    } else if (!user.googleId) {
        // Link googleId to existing user
        await User.updateOne(
            { _id: user._id },
            {
                googleId,
                isVerified: true,
                ...(avatarUrl ? { 'profile.avatarUrl': avatarUrl } : {}),
            }
        );
        user = await User.findById(user._id).lean();
    }

    // Non-blocking background update for lastLoginAt
    User.updateOne({ _id: user!._id }, { lastLoginAt: new Date() }).catch(() => {});

    const tokenPayload: JwtPayload = {
        id: user!._id.toString(),
        email: user!.email,
        role: user!.role as JwtPayload['role'],
    };

    const refreshTokenStr = generateRefreshToken(tokenPayload);
    
    // Background execution to speed up response
    storeRefreshToken(user!._id.toString(), refreshTokenStr).catch(() => {});

    return {
        user: user!,
        accessToken: generateAccessToken(tokenPayload),
        refreshToken: refreshTokenStr,
    };
}

// ─── Firebase Phone Login ───
export async function firebasePhoneLogin(data: { token: string }) {
    const { token } = data;

    // Verify the Firebase ID token server-side
    const decodedToken = await verifyFirebaseAuthToken(token);
    const phone = decodedToken.phone_number;

    if (!phone) {
        throw new AppError(400, 'Invalid Firebase token: missing phone number.');
    }

    // Find existing user by phone
    let user = await User.findOne({ phone }).lean();

    if (!user) {
        // Create new user
        user = (await User.create({
            email: `${phone.replace('+', '')}@otp.mission100.health`,
            phone,
            role: 'PATIENT',
            isVerified: true, // Phone is verified by Firebase
            isActive: true,
            profile: {
                firstName: 'User',
                lastName: phone.slice(-4),
                avatarUrl: '',
            },
        })).toObject();
    } else if (!user.isVerified) {
        await User.updateOne({ _id: user._id }, { isVerified: true });
    }

    // Non-blocking background update for lastLoginAt
    User.updateOne({ _id: user!._id }, { lastLoginAt: new Date() }).catch(() => {});

    const tokenPayload: JwtPayload = {
        id: user!._id.toString(),
        email: user!.email,
        role: user!.role as JwtPayload['role'],
    };

    const refreshTokenStr = generateRefreshToken(tokenPayload);
    
    // Background execution to speed up response
    storeRefreshToken(user!._id.toString(), refreshTokenStr).catch(() => {});

    return {
        user: user!,
        accessToken: generateAccessToken(tokenPayload),
        refreshToken: refreshTokenStr,
    };
}

// ─── Verify Google ID Token (supports both raw Google tokens and Firebase tokens) ───
async function verifyGoogleToken(idToken: string): Promise<{
    sub: string;
    email: string;
    given_name?: string;
    family_name?: string;
    picture?: string;
}> {
    try {
        // First try: verify as a raw Google ID token using google-auth-library locally
        try {
            const ticket = await googleClient.verifyIdToken({
                idToken: idToken,
                audience: env.googleClientId,
            });
            const payload = ticket.getPayload();
            if (payload) {
                return {
                    sub: payload.sub,
                    email: payload.email!,
                    given_name: payload.given_name,
                    family_name: payload.family_name,
                    picture: payload.picture,
                };
            }
        } catch (e) {
            // Verification failed, maybe it's a Firebase token. Fall through to Firebase check.
            console.error('Google token verification failed, trying Firebase:', e);
        }

        // Second try: verify as a Firebase ID token using Firebase's public key endpoint
        const firebaseRes = await fetch(
            `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=AIzaSyCKeS006bkCzsONdi2DLxyRQX9ida8ALqU`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ idToken }),
            }
        );
        const firebaseData = await firebaseRes.json();

        if (!firebaseRes.ok || firebaseData.error) {
            throw new AppError(401, `Invalid token: ${firebaseData.error?.message || 'Could not verify identity'}`);
        }

        const fbUser = firebaseData.users?.[0];
        if (!fbUser) {
            throw new AppError(401, 'Firebase user not found.');
        }

        // Firebase token: providerUserInfo may contain the Google profile
        const googleProvider = fbUser.providerUserInfo?.find((p: any) => p.providerId === 'google.com');

        return {
            sub: fbUser.localId,
            email: fbUser.email,
            given_name: googleProvider?.displayName?.split(' ')[0] || fbUser.displayName?.split(' ')[0],
            family_name: googleProvider?.displayName?.split(' ').slice(1).join(' ') || fbUser.displayName?.split(' ').slice(1).join(' '),
            picture: fbUser.photoUrl,
        };
    } catch (error) {
        if (error instanceof AppError) throw error;
        throw new AppError(401, 'Failed to verify token.');
    }
}


// ─── Apple Login ───
export async function appleLogin(data: {
    appleId: string;
    email: string;
    firstName: string;
    lastName: string;
}) {
    const { appleId, email, firstName, lastName } = data;

    // Find existing user by appleId or email
    let user = await User.findOne({
        $or: [{ appleId }, { email }],
    }).lean();

    if (!user) {
        // Create new user
        user = (await User.create({
            email,
            appleId,
            role: 'PATIENT',
            isVerified: true,
            isActive: true,
            profile: { firstName, lastName, avatarUrl: '' },
        })).toObject();
    } else if (!user.appleId) {
        // Link appleId to existing user
        await User.updateOne({ _id: user._id }, { appleId, isVerified: true });
        user = await User.findById(user._id).lean();
    }

    const tokenPayload: JwtPayload = {
        id: user!._id.toString(),
        email: user!.email,
        role: user!.role as JwtPayload['role'],
    };

    const refreshTokenStr = generateRefreshToken(tokenPayload);
    
    // Background execution to speed up response
    storeRefreshToken(user!._id.toString(), refreshTokenStr).catch(() => {});
    User.updateOne({ _id: user!._id }, { lastLoginAt: new Date() }).catch(() => {});

    return {
        user: user!,
        accessToken: generateAccessToken(tokenPayload),
        refreshToken: refreshTokenStr,
    };
}

// ─── Refresh Token ───
export async function refreshAccessToken(refreshTokenStr: string) {
    // Verify the token exists in DB and is not revoked
    const storedToken = await RefreshToken.findOne({ token: refreshTokenStr, isRevoked: false }).lean();
    if (!storedToken) {
        throw new AppError(401, 'Invalid or revoked refresh token.');
    }

    const { verifyRefreshToken } = require('../middleware/auth');
    const decoded = verifyRefreshToken(refreshTokenStr) as JwtPayload;

    // Verify user still exists and is active
    const user = await User.findById(decoded.id).select('_id email role isActive').lean();
    if (!user || !user.isActive) {
        throw new AppError(401, 'User not found or deactivated.');
    }

    // Revoke old refresh token (rotation)
    await RefreshToken.updateOne({ _id: storedToken._id }, { isRevoked: true });

    const tokenPayload: JwtPayload = {
        id: decoded.id,
        email: decoded.email,
        role: decoded.role,
    };

    const newRefreshTokenStr = generateRefreshToken(tokenPayload);
    // Persist new refresh token
    await storeRefreshToken(user._id.toString(), newRefreshTokenStr);

    return {
        accessToken: generateAccessToken(tokenPayload),
        refreshToken: newRefreshTokenStr,
    };
}

// ─── Store Refresh Token ───
export async function storeRefreshToken(userId: string, token: string): Promise<void> {
    // Default 7-day expiry matching JWT refresh token expiry
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await RefreshToken.create({ token, userId, expiresAt });
}

// ─── Delete Refresh Token (logout) ───
export async function deleteRefreshToken(token: string) {
    await RefreshToken.deleteOne({ token });
}

// ─── Get Current User ───
export async function getCurrentUser(userId: string) {
    const user = await User.findById(userId).lean();
    if (!user) throw new AppError(400, 'User not found.');

    let doctor: any = null;
    if (user.role === 'DOCTOR') {
        const { Doctor } = require('../models');
        doctor = await Doctor.findOne({ userId: user._id }).lean();
    }

    return { ...user, doctor };
}

// ─── Forgot Password (OTP) ───
export async function forgotPassword(email: string) {
    const user = await User.findOne({ email }).lean();
    if (!user) {
        // Return success even if user doesn't exist for security reasons
        return true;
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    await OTPCode.create({
        userId: user._id,
        phone: email, // Using phone field for email as well
        code: otp,
        purpose: 'PASSWORD_RESET',
        expiresAt: new Date(Date.now() + 15 * 60 * 1000), // 15 minutes
    });

    if (env.smtpUser) {
        await sendEmail({
            to: email,
            subject: 'Reset Your Mission100 Password',
            html: `
                <div style="font-family: Arial, sans-serif; padding: 20px;">
                    <h2 style="color: #0F766E;">Mission100</h2>
                    <p>Hello,</p>
                    <p>Your password reset code is:</p>
                    <h1 style="letter-spacing: 4px; color: #1E293B;">${otp}</h1>
                    <p>This code will expire in 15 minutes.</p>
                </div>
            `,
        });
    } else {
        console.log(`[DEV ONLY] Password reset OTP for ${email}: ${otp}`);
    }

    return true;
}

// ─── Reset Password ───
export async function resetPassword(email: string, otp: string, newPassword: string) {
    const record = await OTPCode.findOne({
        phone: email,
        code: otp,
        purpose: 'PASSWORD_RESET',
        expiresAt: { $gt: new Date() },
    }).lean();

    if (!record) {
        throw new AppError(400, 'Invalid or expired reset code.');
    }

    const user = await User.findById(record.userId);
    if (!user) {
        throw new AppError(400, 'User not found.');
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await User.updateOne({ _id: user._id }, { passwordHash });

    // Delete the OTP after successful reset
    await OTPCode.deleteOne({ _id: record._id });

    return true;
}

// ─── Send Public Email OTP (no auth, for post-register flow) ───
export async function sendPublicEmailOTP(email: string) {
    const user = await User.findOne({ email }).lean();
    if (!user) {
        // Return success even if user doesn't exist (security)
        return true;
    }

    if (user.isVerified) {
        throw new AppError(400, 'Email is already verified. Please login directly.');
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    await OTPCode.create({
        userId: user._id,
        phone: user.email,
        code: otp,
        purpose: 'EMAIL_VERIFY',
        expiresAt: new Date(Date.now() + 15 * 60 * 1000), // 15 minutes
    });

    if (env.smtpUser) {
        await sendEmail({
            to: email,
            subject: 'Your Mission100 Verification Code',
            html: `
                <div style="font-family: Arial, sans-serif; padding: 20px;">
                    <h2 style="color: #0F766E;">Mission100</h2>
                    <p>Hello,</p>
                    <p>Your email verification code is:</p>
                    <h1 style="letter-spacing: 4px; color: #1E293B;">${otp}</h1>
                    <p>This code will expire in 15 minutes.</p>
                </div>
            `,
        });
    } else {
        // Fallback for dev without SMTP
        console.log(`[DEV ONLY] Email verification OTP for ${email}: ${otp}`);
    }

    return { otp };
}

// ─── Verify Email ───
export async function verifyEmail(email: string, otp: string) {
    const record = await OTPCode.findOne({
        phone: email,
        code: otp,
        purpose: 'EMAIL_VERIFY',
        expiresAt: { $gt: new Date() },
    }).lean();

    if (!record) {
        throw new AppError(400, 'Invalid or expired verification code.');
    }

    const user = await User.findById(record.userId);
    if (!user) {
        throw new AppError(400, 'User not found.');
    }

    // Mark user as verified
    await User.updateOne({ _id: user._id }, { isVerified: true });

    // Delete the OTP after successful verification
    await OTPCode.deleteOne({ _id: record._id });

    return true;
}

// ─── Send Email Verification OTP ───
export async function sendEmailVerification(userId: string) {
    const user = await User.findById(userId).lean();
    if (!user) {
        throw new AppError(400, 'User not found.');
    }

    if (user.isVerified) {
        throw new AppError(400, 'Email is already verified.');
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    await OTPCode.create({
        userId: user._id,
        phone: user.email,
        code: otp,
        purpose: 'EMAIL_VERIFY',
        expiresAt: new Date(Date.now() + 15 * 60 * 1000), // 15 minutes
    });

    if (env.smtpUser) {
        await sendEmail({
            to: user.email,
            subject: 'Verify your Mission100 Account',
            html: `
                <div style="font-family: Arial, sans-serif; padding: 20px;">
                    <h2 style="color: #0F766E;">Mission100</h2>
                    <p>Welcome, ${user.profile?.firstName || 'User'}!</p>
                    <p>Your email verification code is:</p>
                    <h1 style="letter-spacing: 4px; color: #1E293B;">${otp}</h1>
                    <p>This code will expire in 15 minutes.</p>
                </div>
            `,
        });
    } else {
        console.log(`[DEV ONLY] Email verification OTP for ${user.email}: ${otp}`);
    }

    return true;
}

// ─── Change Password ───
export async function changePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await User.findById(userId);
    if (!user) {
        throw new AppError(400, 'User not found.');
    }

    if (!user.passwordHash) {
        throw new AppError(400, 'Cannot change password for social login accounts.');
    }

    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) {
        throw new AppError(400, 'Current password is incorrect.');
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await User.updateOne({ _id: user._id }, { passwordHash });

    return true;
}