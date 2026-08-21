import { Request, Response, NextFunction } from 'express';
import { HealthPlan } from '../../models/HealthPlan';
import { User } from '../../models/User';

export class PlanController {
  static async listPlans(_req: Request, res: Response, next: NextFunction) {
    try {
      const plans = await HealthPlan.find().sort({ createdAt: -1 });
      res.json({ success: true, data: plans });
    } catch (error) { next(error); }
  }

  static async createPlan(req: Request, res: Response, next: NextFunction) {
    try {
      const plan = await HealthPlan.create(req.body);
      res.status(201).json({ success: true, data: plan });
    } catch (error) { next(error); }
  }

  static async updatePlan(req: Request, res: Response, next: NextFunction) {
    try {
      const plan = await HealthPlan.findByIdAndUpdate(req.params.id, req.body, { new: true });
      if (!plan) {
        res.status(404).json({ success: false, error: 'Plan not found' });
        return;
      }
      res.json({ success: true, data: plan });
    } catch (error) { next(error); }
  }

  static async deletePlan(req: Request, res: Response, next: NextFunction) {
    try {
      const plan = await HealthPlan.findByIdAndDelete(req.params.id);
      if (!plan) {
        res.status(404).json({ success: false, error: 'Plan not found' });
        return;
      }
      res.json({ success: true, data: plan });
    } catch (error) { next(error); }
  }

  static async assignPlan(req: Request, res: Response, next: NextFunction) {
    try {
      const { planId } = req.body;
      const user = await User.findById(req.params.id);
      if (!user) {
        res.status(404).json({ success: false, error: 'User not found' });
        return;
      }
      const plan = await HealthPlan.findById(planId);
      if (!plan) {
        res.status(404).json({ success: false, error: 'Plan not found' });
        return;
      }

      if (!user.assignedPlans) {
        user.assignedPlans = [];
      }
      
      if (!user.assignedPlans.includes(planId)) {
        user.assignedPlans.push(planId);
        await user.save();
      }
      res.json({ success: true, message: 'Plan assigned successfully', data: user });
    } catch (error) { next(error); }
  }
}
