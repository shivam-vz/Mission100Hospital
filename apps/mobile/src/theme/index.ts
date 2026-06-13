// ═══════════════════════════════════════════════════════════
// Mission100 — Theme Index
// ═══════════════════════════════════════════════════════════

export { Colors } from './colors';
export { Typography } from './typography';
export { Spacing, Layout } from './spacing';
export { Shadows } from './shadows';

import { Colors } from './colors';
import { Typography } from './typography';
import { Spacing, Layout } from './spacing';
import { Shadows } from './shadows';

export const Theme = {
    colors: Colors,
    typography: Typography,
    spacing: Spacing,
    layout: Layout,
    shadows: Shadows,
};

export default Theme;