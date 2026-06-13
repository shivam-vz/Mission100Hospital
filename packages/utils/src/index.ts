// ═══════════════════════════════════════════════════
// Mission100 — Shared Utilities
// ═══════════════════════════════════════════════════

// ─── Date Utilities ───
export function formatDate(date: string | Date): string {
  const d = new Date(date);
  return d.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatTime(time: string): string {
  const [hours, minutes] = time.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
}

export function formatDateTime(date: string | Date): string {
  const d = new Date(date);
  return d.toLocaleString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getRelativeTime(date: string | Date): string {
  const now = new Date();
  const d = new Date(date);
  const diff = now.getTime() - d.getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return formatDate(date);
}

export function getDayOfWeek(date: string | Date): string {
  const d = new Date(date);
  return d.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();
}

export function isToday(date: string | Date): boolean {
  const d = new Date(date);
  const today = new Date();
  return (
    d.getDate() === today.getDate() &&
    d.getMonth() === today.getMonth() &&
    d.getFullYear() === today.getFullYear()
  );
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function getTimeSlots(
  startTime: string,
  endTime: string,
  durationMinutes: number
): string[] {
  const slots: string[] = [];
  const [startH, startM] = startTime.split(':').map(Number);
  const [endH, endM] = endTime.split(':').map(Number);
  let current = startH * 60 + startM;
  const end = endH * 60 + endM;

  while (current + durationMinutes <= end) {
    const h = Math.floor(current / 60);
    const m = current % 60;
    slots.push(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`);
    current += durationMinutes;
  }
  return slots;
}

// ─── Currency Utilities ───
export function formatCurrency(amount: number, currency = 'INR'): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

// ─── String Utilities ───
export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

export function titleCase(str: string): string {
  return str
    .split(/[\s_]+/)
    .map(capitalize)
    .join(' ');
}

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 3) + '...';
}

export function getInitials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

// ─── Health Score Utilities ───
export function calculateHealthScore(params: {
  bmi?: number;
  sleepHours?: number;
  exerciseMinutes?: number;
  waterIntake?: number;
  stressLevel?: number;
  moodScore?: number;
}): number {
  let score = 50; // baseline

  if (params.bmi) {
    if (params.bmi >= 18.5 && params.bmi <= 24.9) score += 15;
    else if (params.bmi >= 25 && params.bmi <= 29.9) score += 8;
    else score += 3;
  }

  if (params.sleepHours) {
    if (params.sleepHours >= 7 && params.sleepHours <= 9) score += 15;
    else if (params.sleepHours >= 6) score += 8;
    else score += 3;
  }

  if (params.exerciseMinutes) {
    if (params.exerciseMinutes >= 30) score += 10;
    else if (params.exerciseMinutes >= 15) score += 5;
  }

  if (params.waterIntake) {
    if (params.waterIntake >= 8) score += 5;
    else if (params.waterIntake >= 5) score += 3;
  }

  if (params.stressLevel) {
    score += Math.max(0, 5 - params.stressLevel);
  }

  if (params.moodScore) {
    score += params.moodScore;
  }

  return Math.min(100, Math.max(0, Math.round(score)));
}

export function calculateBMI(weightKg: number, heightCm: number): number {
  const heightM = heightCm / 100;
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10;
}

export function getBMICategory(bmi: number): string {
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
}

export function calculateHappinessScore(params: {
  mood: number;
  energyLevel: number;
  sleepQuality: number;
  stressLevel: number;
  socialInteraction: number;
}): number {
  const moodWeight = 0.3;
  const energyWeight = 0.2;
  const sleepWeight = 0.2;
  const stressWeight = 0.15;
  const socialWeight = 0.15;

  const normalizedMood = (params.mood / 5) * 100;
  const normalizedEnergy = (params.energyLevel / 10) * 100;
  const normalizedSleep = (params.sleepQuality / 10) * 100;
  const normalizedStress = ((10 - params.stressLevel) / 10) * 100;
  const normalizedSocial = (params.socialInteraction / 10) * 100;

  return Math.round(
    normalizedMood * moodWeight +
    normalizedEnergy * energyWeight +
    normalizedSleep * sleepWeight +
    normalizedStress * stressWeight +
    normalizedSocial * socialWeight
  );
}

// ─── Constants ───
export const APPOINTMENT_STATUSES = [
  { value: 'PENDING', label: 'Pending', color: '#f59e0b' },
  { value: 'CONFIRMED', label: 'Confirmed', color: '#3b82f6' },
  { value: 'IN_PROGRESS', label: 'In Progress', color: '#8b5cf6' },
  { value: 'COMPLETED', label: 'Completed', color: '#10b981' },
  { value: 'CANCELLED', label: 'Cancelled', color: '#ef4444' },
  { value: 'NO_SHOW', label: 'No Show', color: '#6b7280' },
  { value: 'RESCHEDULED', label: 'Rescheduled', color: '#f97316' },
] as const;

export const SPECIALIZATIONS = [
  'General Medicine',
  'Cardiology',
  'Dermatology',
  'ENT',
  'Gastroenterology',
  'Gynecology',
  'Nephrology',
  'Neurology',
  'Oncology',
  'Ophthalmology',
  'Orthopedics',
  'Pediatrics',
  'Psychiatry',
  'Pulmonology',
  'Radiology',
  'Urology',
  'Endocrinology',
  'Rheumatology',
  'Dentistry',
  'Physiotherapy',
] as const;

export const DEPARTMENTS = [
  'Emergency',
  'Outpatient',
  'Inpatient',
  'Surgery',
  'Diagnostics',
  'Pharmacy',
  'Preventive Care',
  'Rehabilitation',
  'Mental Health',
  'Women\'s Health',
  'Pediatric Care',
  'Geriatric Care',
] as const;

export const DAYS_OF_WEEK = [
  'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY',
  'FRIDAY', 'SATURDAY', 'SUNDAY',
] as const;

// ─── Color Utilities ───
export function getStatusColor(status: string): string {
  const found = APPOINTMENT_STATUSES.find(s => s.value === status);
  return found?.color ?? '#6b7280';
}

export function getSeverityColor(severity: string): string {
  const colors: Record<string, string> = {
    LOW: '#10b981',
    MODERATE: '#f59e0b',
    HIGH: '#f97316',
    CRITICAL: '#ef4444',
  };
  return colors[severity] ?? '#6b7280';
}

export function getMoodEmoji(mood: number): string {
  const emojis = ['😢', '😟', '😐', '😊', '😄'];
  return emojis[Math.max(0, Math.min(4, mood - 1))];
}

// ─── Validation Helpers ───
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidPhone(phone: string): boolean {
  return /^\+?[1-9]\d{9,14}$/.test(phone);
}

export function isValidPincode(pincode: string): boolean {
  return /^\d{6}$/.test(pincode);
}

// ─── Avatar Utilities ───
export function getAvatarUrl(name: string, size = 100): string {
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&size=${size}&background=0D9488&color=fff&bold=true`;
}

// ─── Error Helpers ───
export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code?: string,
    public details?: unknown
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function createError(statusCode: number, message: string, code?: string): AppError {
  return new AppError(statusCode, message, code);
}
