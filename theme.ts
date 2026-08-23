/**
 * PENDANT — theme.ts (drop 2)
 * Drop-in replacement for drop 1's theme. Same plaster ramp and pigments,
 * plus tier tokens and the reveal measurements. 4/8 rhythm, 8px radius cap.
 */

// ---------- primitives: the plaster ramp (warm neutral) ----------
export const plaster = {
  p50: '#FAF7F2',
  p100: '#F3EEE6',
  p200: '#E7E0D5',
  p300: '#D5CCBE',
  p400: '#B3A897',
  p500: '#8C8272',
  p600: '#6B6255',
  p700: '#4A443B',
  p800: '#2E2A25',
  p900: '#1A1815',
  p950: '#0E0D0B',
} as const;

// ---------- primitives: pigments ----------
export const pigment = {
  vermilion: '#E2431F', // the shutter
  viridian: '#1F6F5C', // UNCANNY
  naples: '#E8B84B', // ARGUABLE
  ultramarine: '#2B3F8C', // A STRETCH
} as const;

// ---------- semantic: the spatial split ----------
export const darkroom = {
  bg: plaster.p950,
  surface: plaster.p900,
  raised: plaster.p800,
  ink: plaster.p50,
  inkMuted: plaster.p400,
  inkFaint: plaster.p600,
  line: plaster.p800,
  hairline: 'rgba(250,247,242,0.12)',
} as const;

export const gallery = {
  bg: plaster.p50,
  surface: '#FFFFFF',
  raised: plaster.p100,
  ink: plaster.p900,
  inkMuted: plaster.p600,
  inkFaint: plaster.p400,
  line: plaster.p200,
  hairline: 'rgba(26,24,21,0.12)',
} as const;

// ---------- scale: 4/8 ----------
export const space = {
  x1: 4,
  x2: 8,
  x3: 12,
  x4: 16,
  x5: 24,
  x6: 32,
  x7: 40,
  x8: 48,
  x9: 64,
  x10: 96,
} as const;

export const radius = { sm: 2, md: 4, lg: 8 } as const; // 8 is the cap

export const seam = 2; // the diptych seam, in px

// ---------- type ----------
export const fonts = {
  serif: 'InstrumentSerif_400Regular',
  sans: 'Inter_400Regular',
  sansMed: 'Inter_500Medium',
  sansSemi: 'Inter_600SemiBold',
  mono: 'IBMPlexMono_400Regular',
  monoMed: 'IBMPlexMono_500Medium',
} as const;

export const type = {
  wordmark: { fontFamily: fonts.serif, fontSize: 40, lineHeight: 44, letterSpacing: 1 },
  display: { fontFamily: fonts.serif, fontSize: 32, lineHeight: 36 },
  title: { fontFamily: fonts.serif, fontSize: 24, lineHeight: 28 },
  body: { fontFamily: fonts.sans, fontSize: 16, lineHeight: 24 },
  bodySm: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20 },
  label: { fontFamily: fonts.sansSemi, fontSize: 12, lineHeight: 16 },
  // museum wall-label voice
  micro: { fontFamily: fonts.mono, fontSize: 10, lineHeight: 14, letterSpacing: 1.2 },
  mono: { fontFamily: fonts.mono, fontSize: 12, lineHeight: 18, letterSpacing: 0.8 },
  monoLg: { fontFamily: fonts.monoMed, fontSize: 14, lineHeight: 20, letterSpacing: 1 },
  numeral: { fontFamily: fonts.monoMed, fontSize: 28, lineHeight: 32, letterSpacing: 1 },
} as const;

// ---------- tiers ----------
export type Tier = 'UNCANNY' | 'ARGUABLE' | 'A_STRETCH';

export const tiers: Record<Tier, { label: string; color: string; onColor: string }> = {
  UNCANNY: { label: 'UNCANNY', color: pigment.viridian, onColor: plaster.p50 },
  ARGUABLE: { label: 'ARGUABLE', color: pigment.naples, onColor: plaster.p950 },
  A_STRETCH: { label: 'A STRETCH', color: pigment.ultramarine, onColor: plaster.p50 },
};

export const tierOf = (t: string): Tier =>
  t === 'UNCANNY' || t === 'ARGUABLE' ? t : 'A_STRETCH';
