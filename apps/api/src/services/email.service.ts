import nodemailer from 'nodemailer';
import { env } from '../config/index';

const transporter = nodemailer.createTransport({
  host: env.smtpHost,
  port: env.smtpPort,
  secure: env.smtpPort === 465, // true for 465, false for other ports
  auth: {
    user: env.smtpUser,
    pass: env.smtpPass,
  },
});

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) {
  try {
    const info = await transporter.sendMail({
      from: env.emailFrom,
      to,
      subject,
      html,
    });
    console.log(`[Email Service] Email sent to ${to}: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error(`[Email Service] Error sending email to ${to}:`, error);
    throw error;
  }
}
