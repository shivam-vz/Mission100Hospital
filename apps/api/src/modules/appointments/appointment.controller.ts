// ═══════════════════════════════════════════════════
// Mission100 — Appointment Controller
// ═══════════════════════════════════════════════════

import { Request, Response, NextFunction } from 'express';
import * as appointmentService from '../../services/appointment.service';
import * as paymentService from '../../services/payment.service';
import { auditLog } from '../../middleware/audit';

// ─── Book Appointment ───
export async function bookAppointment(req: Request, res: Response, next: NextFunction) {
  try {
    const { doctorId, date, startTime, type, reason, notes, homeAddress } = req.body;
    const patientId = req.user!.id;

    // Require homeAddress for OFFLINE (home visit) appointments
    if (type === 'OFFLINE' && !homeAddress?.fullAddress) {
      res.status(400).json({ success: false, error: 'Home address is required for in-person home-visit appointments.' });
      return;
    }

    const appointment = await appointmentService.bookAppointment({
      patientId, doctorId, date, startTime, type, reason, notes,
      homeAddress: type === 'OFFLINE' ? homeAddress : undefined,
    });

    await auditLog(patientId, 'BOOK_APPOINTMENT', 'appointments', appointment._id.toString(), {
      doctorId, date, startTime, type,
    }, req);

    res.status(201).json({
      success: true,
      data: appointment,
      message: 'Appointment booked successfully.',
    });
  } catch (error) {
    // Handle known business errors with proper status codes
    if (error instanceof Error) {
      if (error.message === 'Doctor not found.') {
        res.status(404).json({ success: false, error: error.message });
        return;
      }
      if (error.message === 'This slot is already booked.') {
        res.status(409).json({ success: false, error: error.message });
        return;
      }
    }
    next(error);
  }
}

// ─── Get My Appointments ───
export async function getMyAppointments(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const { status, type, upcoming } = req.query;

    const appointments = await appointmentService.getMyAppointments(userId, {
      status: status as string | undefined,
      type: type as string | undefined,
      upcoming: upcoming === 'true',
    });

    res.json({ success: true, data: appointments });
  } catch (error) {
    next(error);
  }
}

// ─── Get Appointment by ID ───
export async function getAppointmentById(req: Request, res: Response, next: NextFunction) {
  try {
    const id = req.params.id as string;
    const appointment = await appointmentService.getAppointmentById(id);

    if (!appointment) {
      res.status(404).json({ success: false, error: 'Appointment not found.' });
      return;
    }

    res.json({ success: true, data: appointment });
  } catch (error) {
    next(error);
  }
}

// ─── Update Appointment ───
export async function updateAppointment(req: Request, res: Response, next: NextFunction) {
  try {
    const id = req.params.id as string;
    const appointment = await appointmentService.updateAppointment(id, req.body);

    await auditLog(req.user!.id, 'UPDATE_APPOINTMENT', 'appointments', id, req.body, req);

    res.json({ success: true, data: appointment });
  } catch (error) {
    next(error);
  }
}

// ─── Cancel Appointment ───
export async function cancelAppointment(req: Request, res: Response, next: NextFunction) {
  try {
    const id = req.params.id as string;
    const { reason } = req.body;

    const appointment = await appointmentService.cancelAppointment(id, reason);

    // If there's a payment, process refund
    if (appointment) {
      const paymentByAppointment = await paymentService.getPaymentHistory(req.user!.id);
      const matchingPayment = paymentByAppointment.find(
        (p: any) => p.appointmentId?.toString() === appointment._id.toString() && p.status === 'COMPLETED'
      );
      if (matchingPayment) {
        await paymentService.refundPayment(appointment._id.toString(), reason);
      }
    }

    await auditLog(req.user!.id, 'CANCEL_APPOINTMENT', 'appointments', id, { reason }, req);

    res.json({ success: true, data: appointment, message: 'Appointment cancelled.' });
  } catch (error) {
    next(error);
  }
}

// ─── Reschedule Appointment ───
export async function rescheduleAppointment(req: Request, res: Response, next: NextFunction) {
  try {
    const id = req.params.id as string;
    const { date, startTime } = req.body;

    if (!date || !startTime) {
      res.status(400).json({ success: false, error: 'New date and time required.' });
      return;
    }

    const appointment = await appointmentService.rescheduleAppointment(id, { date, startTime });

    await auditLog(req.user!.id, 'RESCHEDULE_APPOINTMENT', 'appointments', id, { date, startTime }, req);

    res.json({ success: true, data: appointment, message: 'Appointment rescheduled.' });
  } catch (error) {
    next(error);
  }
}
