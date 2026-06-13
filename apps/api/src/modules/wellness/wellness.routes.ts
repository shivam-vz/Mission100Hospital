import { Router } from 'express';
import { WellnessController } from './wellness.controller';
import { authenticate } from '../../middleware/auth';

const router = Router();

// Fitness
router.get('/fitness', authenticate, WellnessController.getFitnessData);
router.put('/fitness', authenticate, WellnessController.updateFitnessData);

// Diet
router.get('/diet', authenticate, WellnessController.getDietPlan);
router.post('/diet', authenticate, WellnessController.createDietPlan);

// Happiness
router.get('/happiness', authenticate, WellnessController.getHappinessIndex);
router.post('/happiness', authenticate, WellnessController.submitHappiness);

// Ayurveda
router.get('/ayurveda', authenticate, WellnessController.getAyurvedaProfile);
router.post('/ayurveda', authenticate, WellnessController.submitAyurvedaAssessment);

// Longevity
router.get('/longevity', authenticate, WellnessController.getLongevityProfile);
router.put('/longevity', authenticate, WellnessController.updateLongevityProfile);

export default router;
