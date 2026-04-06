/**
 * theme/index.ts
 * Design tokens for SentinelCare — teal accent, dark/light palettes, Inter font.
 */
export const Colors = {
  teal: '#00C9A7',
  tealDark: '#00A88B',
  tealLight: '#33D4B8',
  tealFaded: 'rgba(0, 201, 167, 0.15)',

  danger: '#FF4D6D',
  warning: '#FFB74D',
  success: '#66BB6A',
  info: '#42A5F5',

  dark: {
    background: '#0A0F1E',
    surface: '#111827',
    card: '#1A2235',
    cardBorder: '#243047',
    text: '#F1F5F9',
    textSecondary: '#8896A8',
    textMuted: '#4A5568',
    separator: '#1E293B',
    statusBar: 'dark',
  },
  light: {
    background: '#F5F8FF',
    surface: '#FFFFFF',
    card: '#FFFFFF',
    cardBorder: '#E2E8F0',
    text: '#0F172A',
    textSecondary: '#475569',
    textMuted: '#94A3B8',
    separator: '#E2E8F0',
    statusBar: 'light',
  },
} as const;

export const Fonts = {
  regular: 'System',
  medium: 'System',
  semiBold: 'System',
  bold: 'System',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const Shadow = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  heavy: {
    shadowColor: '#00C9A7',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 10,
  },
};

export type ThemeMode = 'dark' | 'light';

export function getTheme(mode: ThemeMode) {
  return {
    colors: mode === 'dark' ? Colors.dark : Colors.light,
    accent: Colors.teal,
    accentDark: Colors.tealDark,
    accentLight: Colors.tealLight,
    accentFaded: Colors.tealFaded,
    danger: Colors.danger,
    warning: Colors.warning,
    success: Colors.success,
    info: Colors.info,
    spacing: Spacing,
    radius: BorderRadius,
    shadow: Shadow,
    mode,
  };
}

export type Theme = ReturnType<typeof getTheme>;
