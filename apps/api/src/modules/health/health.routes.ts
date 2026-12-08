import { Router, Request, Response, NextFunction } from 'express';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { happinessAssessmentSchema, wellnessGoalSchema } from '@mission100/validation';
import { WellnessGoal, HappinessIndex, HealthCheckup } from '../../models';

const router = Router();

// ─── Record Happiness & Symptoms ───
router.post('/happiness', authenticate, validate(happinessAssessmentSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { mood, energyLevel, sleepHours, sleepQuality, stressLevel, socialInteraction } = req.body;

    const assessment = await HappinessIndex.create({
      user: req.user!.id,
      mood, energyLevel, sleepHours, sleepQuality, stressLevel, socialInteraction,
      date: new Date()
    });

    res.status(201).json({ success: true, data: assessment });
  } catch (error) {
    next(error);
  }
});

// ─── Get Happiness Trends ───
router.get('/happiness/trends', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { days = '30' } = req.query;
    const since = new Date();
    since.setDate(since.getDate() - Number(days));

    const assessments = await HappinessIndex.find({ user: req.user!.id, date: { $gte: since } }).sort({ date: -1 });

    const avgScore = assessments.length > 0
      ? assessments.reduce((sum: number, a: any) => sum + (a.score || 0), 0) / assessments.length
      : 0;

    res.json({ success: true, data: { assessments, avgScore } });
  } catch (error) {
    next(error);
  }
});

// ─── Set Wellness Goal ───
router.post('/goals', authenticate, validate(wellnessGoalSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const goal = await WellnessGoal.create({
      user: req.user!.id,
      ...req.body,
    });
    res.status(201).json({ success: true, data: goal });
  } catch (error) {
    next(error);
  }
});

// ─── Get Wellness Goals ───
router.get('/goals', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const goals = await WellnessGoal.find({ user: req.user!.id }).sort({ createdAt: -1 });
    res.json({ success: true, data: goals });
  } catch (error) {
    next(error);
  }
});

// ─── Book Health Checkup ───
router.post('/checkups', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { focusArea, preferredDate, symptoms, patientName, phone, dob, gender, address } = req.body;
    
    if (!focusArea || !preferredDate || !patientName || !phone || !dob || !address) {
      res.status(400).json({ success: false, error: 'Missing required patient details or booking info' });
      return;
    }

    const checkup = await HealthCheckup.create({
      user: req.user!.id,
      patientName,
      phone,
      dob,
      gender,
      address,
      focusArea,
      preferredDate,
      symptoms
    });

    res.status(201).json({ success: true, data: checkup });
  } catch (error) {
    next(error);
  }
});

// ─── Get Health Checkups ───
router.get('/checkups', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const checkups = await HealthCheckup.find({ user: req.user!.id }).sort({ createdAt: -1 });
    res.json({ success: true, data: checkups });
  } catch (error) {
    next(error);
  }
});

export default router;
