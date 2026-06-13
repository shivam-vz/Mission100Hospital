// ═══════════════════════════════════════════════════════════
// Mission100 — Premium Healthcare Color Palette
// ═══════════════════════════════════════════════════════════

export const Colors = {
    // ─── Primary Whites (70%) ───
    white: '#FFFFFF',
    whiteSoft: '#F8FAFC',
    whiteWarm: '#F5F7FA',
    whiteGray: '#F1F5F9',

    // ─── Medical Green (20%) ───
    greenPrimary: '#16A34A',
    greenBright: '#22C55E',
    greenLight: '#4ADE80',
    greenMuted: '#86EFAC',
    greenBg: '#F0FDF4',
    greenDark: '#15803D',

    // ─── Trust Blue (10%) ───
    bluePrimary: '#2563EB',
    blueBright: '#3B82F6',
    blueLight: '#60A5FA',
    blueMuted: '#93C5FD',
    blueBg: '#EFF6FF',
    blueDark: '#1D4ED8',

    // ─── Accent Colors ───
    success: '#22C55E',
    successBg: '#F0FDF4',
    warning: '#F59E0B',
    warningBg: '#FFFBEB',
    error: '#EF4444',
    errorBg: '#FEF2F2',
    info: '#3B82F6',
    infoBg: '#EFF6FF',

    // ─── Brand Color ───
    brand: '#16A34A',
    brandLight: '#22C55E',
    brandBg: '#F0FDF4',

    // ─── Text Colors ───
    textPrimary: '#0F172A',
    textSecondary: '#475569',
    textTertiary: '#64748B',
    textMuted: '#94A3B8',
    textLight: '#CBD5E1',
    textWhite: '#FFFFFF',
    textLink: '#2563EB',

    // ─── Border / Divider ───
    borderLight: '#F1F5F9',
    borderDefault: '#E2E8F0',
    borderMedium: '#CBD5E1',
    borderDark: '#94A3B8',

    // ─── Shadow ───
    shadowColor: '#000000',
    shadowLight: 'rgba(0, 0, 0, 0.03)',
    shadowMedium: 'rgba(0, 0, 0, 0.05)',
    shadowHeavy: 'rgba(0, 0, 0, 0.08)',
    shadowBrand: 'rgba(16, 163, 74, 0.2)',
    shadowBlue: 'rgba(37, 99, 235, 0.2)',
    shadowError: 'rgba(239, 68, 68, 0.2)',

    // ─── Overlay ───
    overlayLight: 'rgba(255, 255, 255, 0.7)',
    overlayMedium: 'rgba(255, 255, 255, 0.85)',
    overlayDark: 'rgba(15, 23, 42, 0.6)',
    overlayBrand: 'rgba(16, 163, 74, 0.15)',
    overlayBlue: 'rgba(37, 99, 235, 0.15)',

    // ─── Glassmorphism ───
    glassBackground: 'rgba(255, 255, 255, 0.85)',
    glassBorder: 'rgba(255, 255, 255, 0.5)',
    glassShadow: 'rgba(0, 0, 0, 0.08)',

    // ─── Gradient ───
    gradientGreenStart: '#16A34A',
    gradientGreenEnd: '#4ADE80',
    gradientBlueStart: '#2563EB',
    gradientBlueEnd: '#60A5FA',
    gradientDarkStart: '#0F172A',
    gradientDarkEnd: '#1E293B',
    gradientHealthStart: '#22C55E',
    gradientHealthEnd: '#16A34A',

    // ─── Screen Backgrounds ───
    screenBackground: '#F8FAFC',
    cardBackground: '#FFFFFF',
    inputBackground: '#F8FAFC',

    // ─── Specialty Colors ───
    heartRed: '#EF4444',
    heartRedBg: '#FEF2F2',
    brainPurple: '#8B5CF6',
    brainPurpleBg: '#F5F3FF',
    eyeOrange: '#F97316',
    eyeOrangeBg: '#FFF7ED',
    boneYellow: '#EAB308',
    boneYellowBg: '#FEFCE8',
    lungCyan: '#06B6D4',
    lungCyanBg: '#ECFEFF',
    skinPink: '#EC4899',
    skinPinkBg: '#FDF2F8',
    dentalTeal: '#14B8A6',
    dentalTealBg: '#F0FDFA',
};

export type ColorKey = keyof typeof Colors;