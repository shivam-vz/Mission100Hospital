// ═══════════════════════════════════════════════════
// Mission100 — Wellness Controller (Real MongoDB Models)
// ═══════════════════════════════════════════════════

import { Request, Response } from 'express';
import { FitnessLog } from '../../models/FitnessLog';
import { DietPlan } from '../../models/DietPlan';
import { HappinessIndex } from '../../models/HappinessIndex';
import { AyurvedaProfile } from '../../models/AyurvedaProfile';
import { LongevityProfile } from '../../models/LongevityProfile';

export class WellnessController {

  // ─── Fitness ───

  static async getFitnessData(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      let log = await FitnessLog.findOne({ userId, date: { $gte: today } });

      if (!log) {
        log = await FitnessLog.create({
          userId,
          date: today,
          steps: 0,
          distance: 0,
          caloriesBurned: 0,
          activeMinutes: 0,
          exercises: [],
        });
      }

      // Get weekly history
      const weekAgo = new Date(today);
      weekAgo.setDate(weekAgo.getDate() - 7);
      const weeklyLogs = await FitnessLog.find({
        userId,
        date: { $gte: weekAgo, $lte: today },
      }).sort({ date: 1 }).lean();

      const weeklySteps = weeklyLogs.map(l => ({
        day: new Date(l.date).toLocaleDateString('en-US', { weekday: 'short' }),
        steps: l.steps || 0,
        calories: l.caloriesBurned || 0,
        distance: l.distance || 0,
        activeMinutes: l.activeMinutes || 0,
      }));

      res.json({
        success: true,
        data: {
          today: {
            steps: log.steps,
            distance: log.distance,
            calories: log.caloriesBurned,
            activeMinutes: log.activeMinutes,
            exercises: log.exercises || [],
            heartRate: log.heartRate || {},
            sleep: log.sleep || {},
            waterIntake: log.waterIntake || 0,
          },
          weekly: weeklySteps,
          targets: {
            steps: 10000,
            calories: 500,
            distance: 8,
            activeMinutes: 60,
          },
        },
        message: 'Fitness data retrieved',
      });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  static async updateFitnessData(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const log = await FitnessLog.findOneAndUpdate(
        { userId, date: { $gte: today } },
        { ...req.body, userId, date: today },
        { upsert: true, new: true }
      );

      res.json({ success: true, data: log, message: 'Fitness data updated' });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  // ─── Diet ───

  static async getDietPlan(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      const plan = await DietPlan.findOne({ userId, endDate: { $gte: new Date() } })
        .sort({ startDate: -1 }).lean();

      if (!plan) {
        // Return default AI-generated plan template
        return res.json({
          success: true,
          data: {
            title: 'Balanced Wellness Plan',
            goal: 'MAINTENANCE',
            dailyTargets: {
              calories: 2000,
              protein: 75,
              carbs: 250,
              fats: 65,
              fiber: 30,
              water: 2.5,
            },
            meals: [
              {
                type: 'BREAKFAST',
                time: '08:00',
                items: [
                  { name: 'Oatmeal with fruits', quantity: '1 bowl', calories: 350, protein: 12, carbs: 60, fats: 8 },
                  { name: 'Green tea', quantity: '1 cup', calories: 5, protein: 0, carbs: 1, fats: 0 },
                ],
                totalCalories: 355,
              },
              {
                type: 'LUNCH',
                time: '12:30',
                items: [
                  { name: 'Brown rice with dal', quantity: '1 plate', calories: 450, protein: 18, carbs: 70, fats: 10 },
                  { name: 'Mixed vegetable curry', quantity: '1 bowl', calories: 150, protein: 5, carbs: 15, fats: 8 },
                  { name: 'Cucumber salad', quantity: '1 bowl', calories: 50, protein: 2, carbs: 8, fats: 1 },
                ],
                totalCalories: 650,
              },
              {
                type: 'DINNER',
                time: '19:00',
                items: [
                  { name: 'Grilled chicken breast', quantity: '200g', calories: 330, protein: 60, carbs: 0, fats: 8 },
                  { name: 'Steamed vegetables', quantity: '1 bowl', calories: 100, protein: 4, carbs: 12, fats: 2 },
                  { name: 'Roti', quantity: '2 pieces', calories: 200, protein: 6, carbs: 40, fats: 2 },
                ],
                totalCalories: 630,
              },
              {
                type: 'SNACK_1',
                time: '16:00',
                items: [
                  { name: 'Mixed nuts', quantity: '30g', calories: 180, protein: 5, carbs: 6, fats: 16 },
                  { name: 'Coconut water', quantity: '1 glass', calories: 45, protein: 1, carbs: 10, fats: 0 },
                ],
                totalCalories: 225,
              },
            ],
            totalDailyCalories: 1860,
          },
          message: 'Diet plan retrieved',
        });
      }

      res.json({ success: true, data: plan, message: 'Diet plan retrieved' });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  static async createDietPlan(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      const plan = await DietPlan.create({ ...req.body, userId });
      res.status(201).json({ success: true, data: plan, message: 'Diet plan created' });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  // ─── Happiness ───

  static async getHappinessIndex(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      const days = parseInt(req.query.days as string) || 30;

      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - days);

      const entries = await HappinessIndex.find({ userId, date: { $gte: cutoff } })
        .sort({ date: -1 }).lean();

      const latest = entries[0] || null;

      res.json({
        success: true,
        data: {
          latest,
          history: entries.map(e => ({
            date: e.date,
            score: e.happinessScore,
            mood: e.mood,
            stressLevel: e.stressLevel,
            energyLevel: e.energyLevel,
            sleepQuality: e.sleepQuality,
          })),
          average: entries.length
            ? Math.round(entries.reduce((s, e) => s + e.happinessScore, 0) / entries.length)
            : 0,
          trend: latest?.trend || 'STABLE',
        },
        message: 'Happiness index retrieved',
      });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  static async submitHappiness(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      const { mood, energyLevel, sleepHours, sleepQuality, stressLevel, socialInteraction, gratitudeNotes } = req.body;

      // Calculate happiness score (0-100)
      const moodScore = ((mood || 3) / 5) * 25;
      const energyScore = ((energyLevel || 5) / 10) * 20;
      const sleepScore = ((sleepQuality || 5) / 10) * 20;
      const stressInverse = (1 - (stressLevel || 5) / 10) * 20;
      const socialScore = ((socialInteraction || 5) / 10) * 15;
      const happinessScore = Math.round(moodScore + energyScore + sleepScore + stressInverse + socialScore);

      // Get previous score for trend
      const previous = await HappinessIndex.findOne({ userId }).sort({ date: -1 }).lean();
      let trend = 'STABLE';
      if (previous) {
        if (happinessScore > previous.happinessScore + 5) trend = 'IMPROVING';
        else if (happinessScore < previous.happinessScore - 5) trend = 'DECLINING';
      }

      const entry = await HappinessIndex.create({
        userId,
        date: new Date(),
        mood, energyLevel, sleepHours, sleepQuality, stressLevel,
        socialInteraction, gratitudeNotes, happinessScore,
        previousScore: previous?.happinessScore || null,
        trend,
      });

      res.status(201).json({ success: true, data: entry, message: 'Happiness logged' });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  // ─── Ayurveda ───

  static async getAyurvedaProfile(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      let profile = await AyurvedaProfile.findOne({ userId }).lean();

      if (!profile) {
        // Default profile
        return res.json({
          success: true,
          data: {
            primaryDosha: 'PITTA',
            doshaScores: { vata: 25, pitta: 45, kapha: 30 },
            recommendations: {
              diet: [
                'Favor cool, refreshing foods',
                'Include sweet, bitter, and astringent tastes',
                'Reduce spicy, sour, and salty foods',
                'Eat fresh fruits and vegetables',
              ],
              lifestyle: [
                'Practice cooling pranayama (Sheetali)',
                'Avoid excessive heat and sun exposure',
                'Maintain a regular daily routine',
                'Take breaks during intense work',
              ],
              herbs: ['Amla', 'Shatavari', 'Brahmi', 'Neem'],
              yogaPractices: ['Moon Salutation', 'Forward bends', 'Seated twists', 'Savasana'],
              exerciseTypes: ['Swimming', 'Walking', 'Gentle yoga', 'Cycling'],
              seasonalAdvice: 'During summer, avoid peak sun hours and stay hydrated with coconut water.',
            },
          },
          message: 'Take the dosha quiz to get your personalized Ayurveda profile',
        });
      }

      res.json({ success: true, data: profile, message: 'Ayurveda profile retrieved' });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  static async submitAyurvedaAssessment(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;

      const profile = await AyurvedaProfile.findOneAndUpdate(
        { userId },
        { ...req.body, userId, assessmentDate: new Date() },
        { upsert: true, new: true }
      );

      res.status(201).json({ success: true, data: profile, message: 'Ayurveda profile saved' });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  // ─── Longevity ───

  static async getLongevityProfile(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      let profile = await LongevityProfile.findOne({ userId }).lean();

      if (!profile) {
        return res.json({
          success: true,
          data: {
            actualAge: 35,
            biologicalAge: 31,
            lifeExpectancy: 87,
            healthspanYears: 78,
            factors: {
              sleep: { score: 75, label: 'Good', recommendation: 'Maintain 7-8 hours' },
              exercise: { score: 70, label: 'Active', recommendation: 'Add strength training 2x/week' },
              nutrition: { score: 80, label: 'Excellent', recommendation: 'Keep balanced diet' },
              stress: { score: 60, label: 'Moderate', recommendation: 'Try daily meditation' },
              socialConnection: { score: 85, label: 'Strong', recommendation: 'Maintain social bonds' },
              cognitiveHealth: { score: 72, label: 'Good', recommendation: 'Learn new skills regularly' },
            },
            recommendations: [
              'Add 30 minutes of strength training twice per week',
              'Practice 10 minutes of daily mindfulness meditation',
              'Include more omega-3 rich foods in your diet',
              'Get regular health screenings annually',
            ],
            bioMarkers: {
              bmi: 23.5,
              bloodPressure: '120/80',
              restingHeartRate: 68,
              hba1c: 5.4,
            },
          },
          message: 'Longevity profile retrieved',
        });
      }

      res.json({ success: true, data: profile, message: 'Longevity profile retrieved' });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  static async updateLongevityProfile(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;

      const profile = await LongevityProfile.findOneAndUpdate(
        { userId },
        { ...req.body, userId },
        { upsert: true, new: true }
      );

      res.json({ success: true, data: profile, message: 'Longevity profile updated' });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }
}
