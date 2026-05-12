export const colors = {
  emerald50:  '#ecfdf5',
  emerald100: '#d1fae5',
  emerald300: '#6ee7b7',
  emerald400: '#34d399',
  emerald500: '#10b981',
  emerald600: '#059669',
  emerald700: '#047857',
  emerald800: '#065f46',
  emerald900: '#064e3b',

  slate50:  '#f8fafc',
  slate100: '#f1f5f9',
  slate200: '#e2e8f0',
  slate300: '#cbd5e1',
  slate400: '#94a3b8',
  slate500: '#64748b',
  slate600: '#475569',
  slate700: '#334155',
  slate800: '#1e293b',
  slate900: '#0f172a',

  amber100: '#fef3c7',
  amber500: '#f59e0b',
  amber800: '#92400e',

  rose50:  '#fef2f2',
  rose500: '#ef4444',
  rose700: '#b91c1c',

  white: '#ffffff',
};

export const tokens = {
  primary:        colors.emerald600,
  primaryHover:   colors.emerald700,
  primarySoft:    colors.emerald50,
  bgApp:          colors.slate50,
  bgCard:         colors.white,
  bgHeader:       colors.emerald700,
  textPrimary:    colors.slate900,
  textSecondary:  colors.slate500,
  textMuted:      colors.slate400,
  textOnDark:     colors.white,
  borderSoft:     colors.slate200,
  borderStrong:   colors.slate300,
  error:          colors.rose500,
  warning:        colors.amber500,
};

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
};

export const typography = {
  h1: { fontSize: 28, fontWeight: '700', letterSpacing: -0.5 },
  h2: { fontSize: 22, fontWeight: '700', letterSpacing: -0.3 },
  h3: { fontSize: 17, fontWeight: '600' },
  body: { fontSize: 15, fontWeight: '400' },
  small: { fontSize: 13, fontWeight: '400' },
  caption: { fontSize: 11, fontWeight: '500', textTransform: 'uppercase', letterSpacing: 0.6 },
};
