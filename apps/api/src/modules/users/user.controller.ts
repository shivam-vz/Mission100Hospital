// ═══════════════════════════════════════════════════
// Mission100 — User Controller
// ═══════════════════════════════════════════════════

import { Request, Response, NextFunction } from 'express';
import * as userService from '../../services/user.service';
import { MedicalRecord } from '../../models/MedicalRecord';

// ─── Get Profile ───
export async function getProfile(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await userService.getProfile(req.user!.id);
    if (!user) {
      res.status(404).json({ success: false, error: 'User not found.' });
      return;
    }
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
}

// ─── Update Profile ───
export async function updateProfile(req: Request, res: Response, next: NextFunction) {
  try {
    const profile = await userService.updateProfile(req.user!.id, req.body);
    res.json({ success: true, data: profile, message: 'Profile updated successfully.' });
  } catch (error) {
    next(error);
  }
}

// ─── Update Avatar ───
export async function updateAvatar(req: Request, res: Response, next: NextFunction) {
  try {
    const { avatarUrl } = req.body;
    const profile = await userService.updateAvatar(req.user!.id, avatarUrl);
    res.json({ success: true, data: profile });
  } catch (error) {
    next(error);
  }
}

// ─── Medical History (embedded in User) ───
export async function getMedicalHistory(req: Request, res: Response, next: NextFunction) {
  try {
    const history = await userService.getMedicalHistory(req.user!.id);
    res.json({ success: true, data: history });
  } catch (error) {
    next(error);
  }
}

export async function getMedicalHistoryFile(req: Request, res: Response, next: NextFunction) {
  try {
    const record = await MedicalRecord.findOne({ _id: req.params.id, userId: req.user!.id }).select('files').lean() as any;
    if (!record || !record.files?.length) {
      res.status(404).json({ success: false, error: 'File not found.' });
      return;
    }
    const file = record.files[0];
    if (!file.url || !file.url.startsWith('data:')) {
      res.status(404).json({ success: false, error: 'File data unavailable.' });
      return;
    }
    const [header, base64Data] = file.url.split(',');
    const mimeType = header.split(':')[1].split(';')[0];
    const buffer = Buffer.from(base64Data, 'base64');
    res.setHeader('Content-Type', mimeType);
    res.setHeader('Content-Disposition', `inline; filename="${file.fileName}"`);
    res.send(buffer);
  } catch (error) {
    next(error);
  }
}

export async function addMedicalHistory(req: Request, res: Response, next: NextFunction) {
  try {
    const entry = await userService.addMedicalHistory(req.user!.id, req.body);
    res.status(201).json({ success: true, data: entry });
  } catch (error) {
    next(error);
  }
}

export async function deleteMedicalHistory(req: Request, res: Response, next: NextFunction) {
  try {
    await userService.deleteMedicalHistory(req.user!.id, req.params.id);
    res.json({ success: true, message: 'Deleted successfully.' });
  } catch (error) {
    next(error);
  }
}

// ─── Allergies (embedded in User) ───
export async function getAllergies(req: Request, res: Response, next: NextFunction) {
  try {
    const allergies = await userService.getAllergies(req.user!.id);
    res.json({ success: true, data: allergies });
  } catch (error) {
    next(error);
  }
}

export async function addAllergy(req: Request, res: Response, next: NextFunction) {
  try {
    const allergy = await userService.addAllergy(req.user!.id, req.body);
    res.status(201).json({ success: true, data: allergy });
  } catch (error) {
    next(error);
  }
}

export async function deleteAllergy(req: Request, res: Response, next: NextFunction) {
  try {
    await userService.deleteAllergy(req.user!.id, req.params.id);
    res.json({ success: true, message: 'Deleted successfully.' });
  } catch (error) {
    next(error);
  }
}

// ─── Medications (embedded in User) ───
export async function getMedications(req: Request, res: Response, next: NextFunction) {
  try {
    const medications = await userService.getMedications(req.user!.id);
    res.json({ success: true, data: medications });
  } catch (error) {
    next(error);
  }
}

export async function addMedication(req: Request, res: Response, next: NextFunction) {
  try {
    const medication = await userService.addMedication(req.user!.id, req.body);
    res.status(201).json({ success: true, data: medication });
  } catch (error) {
    next(error);
  }
}

export async function updateMedication(req: Request, res: Response, next: NextFunction) {
  try {
    const medication = await userService.updateMedication(req.user!.id, req.params.id, req.body);
    res.json({ success: true, data: medication });
  } catch (error) {
    next(error);
  }
}

export async function deleteMedication(req: Request, res: Response, next: NextFunction) {
  try {
    await userService.deleteMedication(req.user!.id, req.params.id);
    res.json({ success: true, message: 'Deleted successfully.' });
  } catch (error) {
    next(error);
  }
}

// ─── Patient Dashboard ───
export async function getDashboard(req: Request, res: Response, next: NextFunction) {
  try {
    const dashboard = await userService.getDashboard(req.user!.id);
    res.json({ success: true, data: dashboard });
  } catch (error) {
    next(error);
  }
}
