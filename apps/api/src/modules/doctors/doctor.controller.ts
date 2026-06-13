// ═══════════════════════════════════════════════════
// Mission100 — Doctor Controller
// ═══════════════════════════════════════════════════

import { Request, Response, NextFunction } from 'express';
import * as doctorService from '../../services/doctor.service';
import { SPECIALIZATIONS, DEPARTMENTS } from '@mission100/utils';

// ─── Search Doctors ───
export async function searchDoctors(req: Request, res: Response, next: NextFunction) {
  try {
    const {
      search, specialization, department, minExperience,
      maxFee, minRating, isAvailableOnline, page = 1,
      limit = 10, sortBy = 'rating', sortOrder = 'desc',
    } = req.query as any;

    const result = await doctorService.searchDoctors({
      search, specialization, department,
      minExperience: minExperience ? Number(minExperience) : undefined,
      maxFee: maxFee ? Number(maxFee) : undefined,
      minRating: minRating ? Number(minRating) : undefined,
      isAvailableOnline: isAvailableOnline === 'true' ? true : undefined,
      page: Number(page),
      limit: Number(limit),
      sortBy,
      sortOrder,
    });

    res.json({
      success: true,
      data: result.doctors,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
}

// ─── Get Doctor by ID ───
export async function getDoctorById(req: Request, res: Response, next: NextFunction) {
  try {
    const doctor = await doctorService.getDoctorById(req.params.id);

    if (!doctor) {
      res.status(404).json({ success: false, error: 'Doctor not found.' });
      return;
    }

    res.json({ success: true, data: doctor });
  } catch (error) {
    next(error);
  }
}

// ─── Get Available Slots ───
export async function getAvailableSlots(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { date } = req.query;

    if (!date) {
      res.status(400).json({ success: false, error: 'Date parameter required (YYYY-MM-DD).' });
      return;
    }

    const result = await doctorService.getAvailableSlots(id, date as string);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

// ─── Get Specializations ───
export async function getSpecializations(_req: Request, res: Response) {
  res.json({ success: true, data: SPECIALIZATIONS });
}

// ─── Get Departments ───
export async function getDepartments(_req: Request, res: Response) {
  res.json({ success: true, data: DEPARTMENTS });
}

// ─── Get Doctor Reviews ───
export async function getDoctorReviews(req: Request, res: Response, next: NextFunction) {
  try {
    const reviews = await doctorService.getDoctorReviews(req.params.id);
    res.json({ success: true, data: reviews });
  } catch (error) {
    next(error);
  }
}

// ─── Update Doctor Profile ───
export async function updateDoctorProfile(req: Request, res: Response, next: NextFunction) {
  try {
    const doctor = await doctorService.updateDoctorProfile(req.user!.id, req.body);
    res.json({ success: true, data: doctor });
  } catch (error) {
    next(error);
  }
}

// ─── Doctor Dashboard ───
export async function getDoctorDashboard(req: Request, res: Response, next: NextFunction) {
  try {
    const dashboard = await doctorService.getDoctorDashboard(req.user!.id);
    if (!dashboard) {
      res.status(404).json({ success: false, error: 'Doctor profile not found.' });
      return;
    }
    res.json({ success: true, data: dashboard });
  } catch (error) {
    next(error);
  }
}

// ─── Schedule Management (embedded in Doctor) ───
export async function addSchedule(req: Request, res: Response, next: NextFunction) {
  try {
    const schedule = await doctorService.addSchedule(req.user!.id, req.body);
    if (!schedule) {
      res.status(404).json({ success: false, error: 'Doctor profile not found.' });
      return;
    }
    res.status(201).json({ success: true, data: schedule });
  } catch (error) {
    next(error);
  }
}

export async function updateSchedule(req: Request, res: Response, next: NextFunction) {
  try {
    // Need to find the doctor's ID first from the user's ID
    const { Doctor } = require('../../models');
    const doctor = await Doctor.findOne({ userId: req.user!.id }).lean();
    if (!doctor) {
      res.status(404).json({ success: false, error: 'Doctor profile not found.' });
      return;
    }

    const updated = await doctorService.updateSchedule(doctor._id.toString(), req.params.id, req.body);
    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
}

export async function deleteSchedule(req: Request, res: Response, next: NextFunction) {
  try {
    const { Doctor } = require('../../models');
    const doctor = await Doctor.findOne({ userId: req.user!.id }).lean();
    if (!doctor) {
      res.status(404).json({ success: false, error: 'Doctor profile not found.' });
      return;
    }

    await doctorService.deleteSchedule(doctor._id.toString(), req.params.id);
    res.json({ success: true, message: 'Schedule deleted.' });
  } catch (error) {
    next(error);
  }
}

// ─── Get My Schedules ───
export async function getMySchedules(req: Request, res: Response, next: NextFunction) {
  try {
    const { Doctor } = require('../../models');
    const doctor = await Doctor.findOne({ userId: req.user!.id }).lean();
    if (!doctor) {
      res.status(404).json({ success: false, error: 'Doctor profile not found.' });
      return;
    }
    res.json({ success: true, data: doctor.schedules || [] });
  } catch (error) {
    next(error);
  }
}

// ─── Get My Doctor Profile ───
export async function getMyDoctorProfile(req: Request, res: Response, next: NextFunction) {
  try {
    const { Doctor } = require('../../models');
    const doctor = await Doctor.findOne({ userId: req.user!.id })
      .populate('userId', 'email profile')
      .lean();
    if (!doctor) {
      res.status(404).json({ success: false, error: 'Doctor profile not found.' });
      return;
    }
    res.json({ success: true, data: doctor });
  } catch (error) {
    next(error);
  }
}

// ─── Get My Consultations ───
export async function getMyConsultations(req: Request, res: Response, next: NextFunction) {
  try {
    const { Appointment, Consultation } = require('../../models');
    const doctor = await require('../../models').Doctor.findOne({ userId: req.user!.id }).lean();
    if (!doctor) {
      res.status(404).json({ success: false, error: 'Doctor profile not found.' });
      return;
    }

    const appointments = await Appointment.find({ doctorId: doctor._id })
      .select('_id')
      .lean();
    const appointmentIds = appointments.map((a: any) => a._id);

    const consultations = await Consultation.find({ appointmentId: { $in: appointmentIds } })
      .populate({ path: 'appointmentId', populate: { path: 'patientId', select: 'email profile' } })
      .sort({ updatedAt: -1 })
      .limit(50)
      .lean();

    res.json({ success: true, data: consultations });
  } catch (error) {
    next(error);
  }
}

// ─── My Patients ───
export async function getMyPatients(req: Request, res: Response, next: NextFunction) {
  try {
    const patients = await doctorService.getMyPatients(req.user!.id);
    if (patients === null) {
      res.status(404).json({ success: false, error: 'Doctor profile not found.' });
      return;
    }
    res.json({ success: true, data: patients });
  } catch (error) {
    next(error);
  }
}

// ─── Add Review ───
export async function addReview(req: Request, res: Response, next: NextFunction) {
  try {
    const { rating, comment } = req.body;
    const review = await doctorService.addReview(req.params.id, req.user!.id, Number(rating), comment);
    res.status(201).json({ success: true, data: review });
  } catch (error) {
    next(error);
  }
}

// ─── Generate Share Token (for own doctor profile) ───
export async function generateShareToken(req: Request, res: Response, next: NextFunction) {
  try {
    const { Doctor } = require('../../models');
    const doctor = await Doctor.findOne({ userId: req.user!.id }).lean();
    if (!doctor) {
      res.status(404).json({ success: false, error: 'Doctor profile not found.' });
      return;
    }

    const shareToken = await doctorService.generateShareToken(doctor._id.toString());
    if (!shareToken) {
      res.status(500).json({ success: false, error: 'Failed to generate share token.' });
      return;
    }

    const webUrl = process.env.WEB_URL || 'http://localhost:5173';
    const shareUrl = `${webUrl}/doctors/shared/${shareToken}`;

    res.json({ success: true, data: { shareToken, shareUrl } });
  } catch (error) {
    next(error);
  }
}

// ─── Generate Share Token (for any doctor by ID) ───
export async function generateShareTokenForDoctor(req: Request, res: Response, next: NextFunction) {
  try {
    const doctorId = req.params.id;
    const shareToken = await doctorService.generateShareToken(doctorId);
    if (!shareToken) {
      res.status(500).json({ success: false, error: 'Failed to generate share token.' });
      return;
    }

    const webUrl = process.env.WEB_URL || 'http://localhost:5173';
    const shareUrl = `${webUrl}/doctors/shared/${shareToken}`;

    res.json({ success: true, data: { shareToken, shareUrl } });
  } catch (error) {
    next(error);
  }
}

// ─── Get Doctor by Share Token (public) ───
export async function getDoctorByShareToken(req: Request, res: Response, next: NextFunction) {
  try {
    const { token } = req.params;
    const doctor = await doctorService.getDoctorByShareToken(token);

    if (!doctor) {
      res.status(404).json({ success: false, error: 'Doctor not found or link expired.' });
      return;
    }

    res.json({ success: true, data: doctor });
  } catch (error) {
    next(error);
  }
}
