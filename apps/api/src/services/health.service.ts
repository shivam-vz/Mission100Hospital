// ═══════════════════════════════════════════════════
// Mission100 — Health & Wellness Service
// Encapsulates all Mongoose health/wellness operations
// ═══════════════════════════════════════════════════

import { HappinessIndex, WellnessGoal } from '../models';
import { calculateHappinessScore } from '@mission100/utils';

// ─── Happiness Assessment ───

export async function createHappinessAssessment(userId: string, data: {
    mood: number;
    energyLevel: number;
    sleepHours: number;
    sleepQuality: number;
    stressLevel: number;
    socialInteraction: number;
    gratitudeNotes?: string;
}) {
    const happinessScore = calculateHappinessScore({
        mood: data.mood,
        energyLevel: data.energyLevel,
        sleepQuality: data.sleepQuality,
        stressLevel: data.stressLevel,
        socialInteraction: data.socialInteraction,
    });

    const assessment = await HappinessIndex.create({
        userId,
        ...data,
        happinessScore,
    });

    return assessment.toObject();
}

export async function getHappinessAssessments(userId: string, days: number = 30) {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const assessments = await HappinessIndex.find({
        userId,
        date: { $gte: since },
    }).sort({ date: -1 }).lean();

    const avgScore = assessments.length > 0
        ? Math.round(assessments.reduce((sum, a) => sum + a.happinessScore, 0) / assessments.length)
        : 0;

    return { assessments, averageScore: avgScore };
}

// ─── Wellness Goals ───

export async function createWellnessGoal(userId: string, data: Record<string, unknown>) {
    const goal = await WellnessGoal.create({ userId, ...data });
    return goal.toObject();
}

export async function getWellnessGoals(userId: string, active?: boolean) {
    const query: Record<string, unknown> = { userId };
    if (active) query.isCompleted = false;

    const goals = await WellnessGoal.find(query)
        .sort({ createdAt: -1 })
        .lean();

    return goals;
}

export async function updateGoalProgress(goalId: string, current: number) {
    const goal = await WellnessGoal.findById(goalId).lean();
    if (!goal) throw new Error('Goal not found.');

    const isCompleted = current >= (goal.target as number);
    const updated = await WellnessGoal.findByIdAndUpdate(
        goalId,
        { current, isCompleted },
        { new: true }
    ).lean();

    return updated;
}

export async function deleteWellnessGoal(goalId: string, userId: string) {
    await WellnessGoal.deleteOne({ _id: goalId, userId });
}