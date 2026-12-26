import { Platform, type ViewStyle } from 'react-native';

/**
 * Cyber Bloom design tokens — light design ported from the Lovable
 * Claimback Prototype (claimback-prototype.lovable.app) on 2026-12-25.
 * Light lavender background, white cards, plum ink, orchid/ember accents,
 * soft tints, pill shapes. Body text uses the system sans (DM Sans on web);
 * headings/numbers use the mono token (JetBrains Mono on web).
 */
export const colors = {
  // Lovable light palette
  bg: '#F8F4FB',
  bgCalm: '#F1EAF7',
  card: '#FFFFFF',
  ink: '#2E1A3E',
  plum: '#412653',
  plumDeep: '#2A1838',
  muted: '#6F5F7E',
  border: '#E4D8EE',
  surfaceMuted: '#F1EAF6',
  orchid: '#D174D2',
  orchidSoft: '#FAE8FA',
  ember: '#E0563F',
  emberSoft: '#FDECE8',
  slate: '#3F567F',
  slateSoft: '#E8EEF6',
  gain: '#178A63',
  gainSoft: '#E4F5EE',
  warning: '#B45309',
  warningSoft: '#FEF3E2',
  // Text-safe variants (WCAG AA >=4.5:1 on white/soft tints); brand
  // orchid/ember/gain stay for graphics, bars and large display only.
  emberText: '#B93A26',
  orchidText: '#9C3FA0',
  gainText: '#147A55',
  white: '#FFFFFF',
  // Legacy aliases (pre-port token names still referenced by screens)
  purple: '#412653', // = plum
  bgDeep: '#F1EAF7', // = bgCalm
  panel: '#FFFFFF', // = card
  panelSolid: '#F1EAF6', // = surfaceMuted
  success: '#178A63', // = gain
};

export const mono = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'monospace',
});

export const radius = { card: 20, hero: 24, input: 16, pill: 999, chip: 999 };
export const spacing = { xs: 6, sm: 10, md: 16, lg: 24, xl: 32 };

/** Soft plum card shadow (web: 0 12px 28px -18px plum at 45%). */
export const shadow: ViewStyle = {
  shadowColor: colors.plum,
  shadowOffset: { width: 0, height: 12 },
  shadowOpacity: 0.16,
  shadowRadius: 14,
  elevation: 3,
};
