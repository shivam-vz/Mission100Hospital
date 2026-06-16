// ═══════════════════════════════════════════════════════════
// Mission100 — Spacing & Layout System
// ═══════════════════════════════════════════════════════════

export const Spacing = {
    // ─── Base Spacing Unit (4px grid) ───
    unit: (scaleFactor: number) => Math.round(4 * scaleFactor),

    // ─── Spacing Values ───
    xs: (scaleFactor: number) => Math.round(4 * scaleFactor),
    sm: (scaleFactor: number) => Math.round(8 * scaleFactor),
    md: (scaleFactor: number) => Math.round(12 * scaleFactor),
    lg: (scaleFactor: number) => Math.round(16 * scaleFactor),
    xl: (scaleFactor: number) => Math.round(20 * scaleFactor),
    xxl: (scaleFactor: number) => Math.round(24 * scaleFactor),
    xxxl: (scaleFactor: number) => Math.round(32 * scaleFactor),
    huge: (scaleFactor: number) => Math.round(40 * scaleFactor),
    mega: (scaleFactor: number) => Math.round(48 * scaleFactor),
    massive: (scaleFactor: number) => Math.round(64 * scaleFactor),

    // ─── Screen Padding ───
    screenHorizontal: (scaleFactor: number) => Math.round(24 * scaleFactor),
    screenTop: (scaleFactor: number) => Math.round(16 * scaleFactor),
    screenBottom: (scaleFactor: number) => Math.round(24 * scaleFactor),

    // ─── Card Padding ───
    cardPadding: (scaleFactor: number) => Math.round(20 * scaleFactor),
    cardPaddingSmall: (scaleFactor: number) => Math.round(16 * scaleFactor),
    cardPaddingLarge: (scaleFactor: number) => Math.round(24 * scaleFactor),

    // ─── Section Spacing ───
    sectionGap: (scaleFactor: number) => Math.round(24 * scaleFactor),
    itemGap: (scaleFactor: number) => Math.round(16 * scaleFactor),
    listItemGap: (scaleFactor: number) => Math.round(12 * scaleFactor),
};


export const Layout = {
    // ─── Border Radius ───
    radius: {
        sm: 8,
        md: 12,
        lg: 16,
        xl: 20,
        xxl: 24,
        round: 28,
        circle: 999,
    },

    // ─── Sizes ───
    avatar: {
        sm: 32,
        md: 44,
        lg: 56,
        xl: 72,
        huge: 100,
        massive: 120,
    },

    icon: {
        sm: 16,
        md: 20,
        lg: 24,
        xl: 28,
        huge: 36,
    },

    button: {
        height: 52,
        heightSmall: 44,
        heightLarge: 60,
    },

    input: {
        height: 52,
    },

    tab: {
        height: 60,
        iconSize: 24,
    },

    card: {
        minHeight: 80,
    },

    // ─── Screen (Android: 360×800 dp, 1080×2400 px @ 3x) ───
    screenWidth: 360,
    screenHeight: 800,
};