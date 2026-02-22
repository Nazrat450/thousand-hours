/**
 * Soft UI / pastel design tokens to match the reference style:
 * gradients, rounded corners, subtle shadows, clean typography.
 */
export const colors = {
  // Pastel gradient endpoints (for LinearGradient)
  gradientStart: '#e8f5e9', // light green
  gradientMid: '#e3f2fd',   // light blue
  gradientEnd: '#f3e5f5',   // light purple

  // Alternate gradient (slightly warmer)
  gradientWarmStart: '#fff8e1',
  gradientWarmEnd: '#e8f5e9',

  // Surfaces
  card: '#ffffff',
  cardSubtle: 'rgba(255,255,255,0.85)',
  /** Softer “glass” card that sits in the gradient without feeling boxy */
  cardGlass: 'rgba(255,255,255,0.88)',
  cardGlassBorder: 'rgba(255,255,255,0.65)',
  overlay: 'rgba(255,255,255,0.7)',

  // Text
  text: '#1a1a1a',
  textSecondary: '#5c5c5c',
  textMuted: '#8e8e93',
  textOnDark: '#ffffff',

  // Actions
  primary: '#2e7d32',   // soft green
  primaryDark: '#1b5e20',
  danger: '#c62828',
  dangerSoft: '#ffebee',

  // Borders / dividers
  border: 'rgba(0,0,0,0.06)',
  borderLight: 'rgba(0,0,0,0.04)',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const borderRadius = {
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  pill: 999,
} as const;

export const shadows = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  /** Softer shadow so cards feel part of the gradient, not floating above */
  cardSoft: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  fab: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
  soft: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
} as const;
