// ═══════════════════════════════════════════════════
// Mission100 — Prescription Routes & Controller
// ═══════════════════════════════════════════════════

import { Router, Request, Response, NextFunction } from 'express';
import { authenticate } from '../../middleware/auth';
import { requireDoctor } from '../../middleware/rbac';
import { validate } from '../../middleware/validate';
import { createPrescriptionSchema } from '@mission100/validation';
import { Prescription, Doctor } from '../../models';

const router = Router();

// ─── Create Prescription (Doctors Only) ───
router.post('/', authenticate, requireDoctor, validate(createPrescriptionSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { patientId, consultationId, diagnosis, medicines, notes, nextFollowUp } = req.body;

    const doctor = await Doctor.findOne({ user: req.user!.id });
    if (!doctor) return res.status(403).json({ success: false, error: 'Doctor profile not found.' });

    const prescription = await Prescription.create({
      doctorId: doctor._id,
      patientId: patientId,
      consultationId: consultationId,
      diagnosis,
      medicines,
      notes,
      nextFollowUp: nextFollowUp ? new Date(nextFollowUp) : undefined,
    });

    res.status(201).json({ success: true, data: prescription });
  } catch (error) {
    next(error);
  }
});

// ─── Get My Prescriptions (Patient) ───
router.get('/my-prescriptions', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const prescriptions = await Prescription.find({ patientId: req.user!.id })
      .populate({ path: 'doctorId', populate: { path: 'userId' } })
      .populate('consultationId')
      .sort({ createdAt: -1 });

    const mapped = prescriptions.map(p => {
      const doc = p.toJSON();
      return {
        ...doc,
        doctor: doc.doctorId ? { ...doc.doctorId, user: (doc.doctorId as any).userId } : null,
        consultation: doc.consultationId
      };
    });

    res.json({ success: true, data: mapped });
  } catch (error) {
    next(error);
  }
});

// ─── Get Prescriptions by Patient (Doctor) ───
router.get('/patient/:userId', authenticate, requireDoctor, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = req.params;
    const doctor = await Doctor.findOne({ user: req.user!.id });
    if (!doctor) return res.status(403).json({ success: false, error: 'Doctor profile not found.' });

    const prescriptions = await Prescription.find({ patient: userId })
      .populate({ path: 'doctor', populate: { path: 'user', populate: 'profile' } })
      .sort({ createdAt: -1 });

    res.json({ success: true, data: prescriptions });
  } catch (error) {
    next(error);
  }
});

// ─── Get Single Prescription ───
router.get('/:id', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate({ path: 'doctor', populate: { path: 'user', populate: 'profile' } })
      .populate({ path: 'patient', populate: 'profile' })
      .populate('consultation');

    if (!prescription) {
      res.status(404).json({ success: false, error: 'Prescription not found.' });
      return;
    }

    // Access control: only the patient or a doctor can view it
    if (req.user!.role === 'PATIENT' && prescription.patientId?.toString() !== req.user!.id) {
      res.status(403).json({ success: false, error: 'Unauthorized.' });
      return;
    }

    res.json({ success: true, data: prescription });
  } catch (error) {
    next(error);
  }
});

export default router;
