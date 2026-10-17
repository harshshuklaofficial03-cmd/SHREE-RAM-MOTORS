// ──────────────────────────────────────────────
// Theme — Brand design tokens for Shree Ram Motors
//
// Design direction: premium automotive identity
//   Primary:   Dark navy blue
//   Surface:   White / neutral backgrounds
//   Accent:    Restrained orange
//   Text:      Near-black / slate greys
// ──────────────────────────────────────────────

export const colors = {
  // ── Brand ────────────────────────────────
  navy: {
    50: '#EEF1F6',
    100: '#D5DBE7',
    200: '#ABB7CF',
    300: '#8193B7',
    400: '#576F9F',
    500: '#1B2A4A', // primary brand
    600: '#162240',
    700: '#111A35',
    800: '#0C122A',
    900: '#070B1F',
  },
  orange: {
    50: '#FFF4ED',
    100: '#FFE4D1',
    200: '#FFC9A3',
    300: '#FFAD75',
    400: '#FF9247',
    500: '#E8701A', // accent
    600: '#C45E15',
    700: '#A04C10',
    800: '#7C3A0B',
    900: '#582806',
  },

  // ── Neutrals ─────────────────────────────
  white: '#FFFFFF',
  background: '#F8F9FB',
  surface: '#FFFFFF',
  border: '#E2E6EE',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',

  // ── Semantic ─────────────────────────────
  success: '#16A34A',
  warning: '#EAB308',
  error: '#DC2626',
  info: '#2563EB',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,
} as const;

export const borderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
} as const;

export const fontFamily = {
  sans: '"Inter", "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif',
  mono: '"JetBrains Mono", "Fira Code", monospace',
} as const;

export const fontSize = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 30,
  '4xl': 36,
} as const;

export const shadows = {
  sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  md: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
  xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
} as const;

/** Full theme object for convenience */
export const theme = {
  colors,
  spacing,
  borderRadius,
  fontFamily,
  fontSize,
  shadows,
} as const;
