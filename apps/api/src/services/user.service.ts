// ═══════════════════════════════════════════════════
// Mission100 — User Service
// Encapsulates all Mongoose user/profile operations
// Note: medicalHistory, allergies, medications are embedded in User
// ═══════════════════════════════════════════════════

import { User, Appointment, Consultation, WellnessGoal, HappinessIndex, MedicalRecord } from '../models';
import { calculateHealthScore } from '@mission100/utils';

// ─── Get Profile ───
export async function getProfile(userId: string) {
    const user = await User.findById(userId)
        .select('-passwordHash -fcmToken')
        .lean();
    return user;
}

// ─── Update Profile ───
export async function updateProfile(userId: string, updateData: Record<string, unknown>) {
    // Separate profile fields from top-level user fields
    const profileFields: Record<string, unknown> = {};
    const userFields: Record<string, unknown> = {};

    const profileKeys = [
        'firstName', 'lastName', 'dateOfBirth', 'gender', 'bloodGroup',
        'height', 'weight', 'avatarUrl', 'address', 'city', 'state',
        'pincode', 'emergencyContact', 'emergencyPhone',
    ];

    for (const [key, value] of Object.entries(updateData)) {
        if (profileKeys.includes(key)) {
            profileFields[key] = value;
        } else if (key !== 'passwordHash' && key !== 'role' && key !== 'isActive') {
            userFields[key] = value;
        }
    }

    const setUpdate: Record<string, unknown> = { ...userFields };
    for (const [key, value] of Object.entries(profileFields)) {
        setUpdate[`profile.${key}`] = value;
    }

    const user = await User.findByIdAndUpdate(userId, { $set: setUpdate }, { new: true })
        .select('-passwordHash -fcmToken')
        .lean();

    return user;
}

// ─── Update Avatar ───
export async function updateAvatar(userId: string, avatarUrl: string) {
    const user = await User.findByIdAndUpdate(
        userId,
        { $set: { 'profile.avatarUrl': avatarUrl } },
        { new: true }
    ).select('-passwordHash -fcmToken').lean();
    return user;
}

// ─── Medical History (embedded in User) ───

export async function getMedicalHistory(userId: string) {
    const [user, records] = await Promise.all([
        User.findById(userId).select('medicalHistory').lean(),
        MedicalRecord.find({ userId }, { 'files.url': 0 }).lean()
    ]);
    
    const embeddedRecords = user?.medicalHistory || [];
    const mappedEmbedded = embeddedRecords.map((r: any) => ({
        _id: r._id,
        type: 'OTHER',
        title: r.condition,
        description: r.notes || (r.status ? `Status: ${r.status}` : ''),
        date: r.diagnosedDate || new Date(),
        attachments: []
    }));

    const mappedCollection = records.map((r: any) => ({
        _id: r._id,
        type: r.type,
        title: r.title,
        description: r.extractedData?.summary || '',
        date: r.date,
        doctor: r.doctorName,
        facility: r.facility,
        attachments: r.files?.map((f: any) => f.fileName) || []
    }));

    return [...mappedEmbedded, ...mappedCollection].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
}

export async function addMedicalHistory(userId: string, entry: {
    condition: string;
    diagnosedDate?: Date;
    status?: string;
    notes?: string;
}) {
    const user = await User.findByIdAndUpdate(
        userId,
        { $push: { medicalHistory: entry } },
        { new: true }
    ).select('medicalHistory').lean();

    // Return the newly added item (last in array)
    const added = user?.medicalHistory?.find(
        (m: any) => m.condition === entry.condition
    );
    return added;
}

export async function deleteMedicalHistory(userId: string, entryId: string) {
    await User.updateOne(
        { _id: userId },
        { $pull: { medicalHistory: { _id: entryId } } }
    );
}

// ─── Allergies (embedded in User) ───

export async function getAllergies(userId: string) {
    const user = await User.findById(userId).select('allergies').lean();
    return user?.allergies || [];
}

export async function addAllergy(userId: string, allergy: {
    allergen: string;
    severity: string;
    reaction?: string;
}) {
    const user = await User.findByIdAndUpdate(
        userId,
        { $push: { allergies: allergy } },
        { new: true }
    ).select('allergies').lean();

    const added = user?.allergies?.find(
        (a: any) => a.allergen === allergy.allergen
    );
    return added;
}

export async function deleteAllergy(userId: string, allergyId: string) {
    await User.updateOne(
        { _id: userId },
        { $pull: { allergies: { _id: allergyId } } }
    );
}

// ─── Medications (embedded in User) ───

export async function getMedications(userId: string) {
    const user = await User.findById(userId).select('medications').lean();
    return user?.medications || [];
}

export async function addMedication(userId: string, medication: {
    name: string;
    dosage: string;
    frequency: string;
    startDate: Date;
    endDate?: Date;
    prescribedBy?: string;
    isActive?: boolean;
}) {
    const user = await User.findByIdAndUpdate(
        userId,
        { $push: { medications: medication } },
        { new: true }
    ).select('medications').lean();

    const added = user?.medications?.find(
        (m: any) => m.name === medication.name
    );
    return added;
}

export async function updateMedication(userId: string, medicationId: string, updateData: Record<string, unknown>) {
    // Build positional update for array element
    const setUpdate: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(updateData)) {
        setUpdate[`medications.$.${key}`] = value;
    }

    const user = await User.findOneAndUpdate(
        { _id: userId, 'medications._id': medicationId },
        { $set: setUpdate },
        { new: true }
    ).select('medications').lean();

    const updated = user?.medications?.find(
        (m: any) => m._id.toString() === medicationId
    );
    return updated;
}

export async function deleteMedication(userId: string, medicationId: string) {
    await User.updateOne(
        { _id: userId },
        { $pull: { medications: { _id: medicationId } } }
    );
}

// ─── Update FCM Token ───
export async function updateFcmToken(userId: string, fcmToken: string) {
    await User.updateOne({ _id: userId }, { fcmToken });
}

// ─── Patient Dashboard ───
export async function getDashboard(userId: string) {
    const now = new Date();

    const [
        upcomingAppointments,
        recentConsultations,
        activeGoals,
        medications,
        latestHappiness,
        profile,
    ] = await Promise.all([
        // Upcoming appointments
        Appointment.find({
            patientId: userId,
            date: { $gte: now },
            status: { $in: ['PENDING', 'CONFIRMED'] },
        }).sort({ date: 1 }).limit(5).lean(),

        // Recent completed consultations
        Consultation.find({
            status: 'COMPLETED',
        }).sort({ createdAt: -1 }).limit(5).lean(),

        // Active wellness goals
        WellnessGoal.find({
            userId,
            isCompleted: false,
        }).limit(5).lean(),

        // Active medications (from embedded User)
        User.findById(userId).select('medications').lean()
            .then(u => u?.medications?.filter((m: any) => m.isActive) || []),

        // Latest happiness assessment
        HappinessIndex.findOne({ userId }).sort({ date: -1 }).lean(),

        // Profile for health score calculation
        User.findById(userId).select('profile').lean(),
    ]);

    const healthScore = calculateHealthScore({
        bmi: profile?.profile?.weight && profile?.profile?.height
            ? profile.profile.weight / ((profile.profile.height / 100) ** 2)
            : undefined,
        sleepHours: latestHappiness?.sleepHours,
        moodScore: latestHappiness?.mood,
        stressLevel: latestHappiness?.stressLevel,
    });

    return {
        upcomingAppointments,
        recentConsultations,
        activeGoals,
        medicineReminders: medications,
        healthScore,
        happinessScore: latestHappiness?.happinessScore || 0,
    };
}