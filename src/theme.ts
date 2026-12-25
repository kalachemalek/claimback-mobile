import { Platform } from 'react-native';

/** Cyber Bloom design tokens (see MOBILE-APP-REPORT.md §6). */
export const colors = {
  purple: '#412653',
  bgDeep: '#2A1838',
  slate: '#3F567F',
  panel: 'rgba(63, 86, 127, 0.55)',
  panelSolid: '#3A2B52',
  orchid: '#D174D2',
  ember: '#E0563F',
  white: '#FFFFFF',
  muted: '#C9B8D9',
  success: '#3DDC97',
  warning: '#FFB84D',
  border: 'rgba(209, 116, 210, 0.45)',
};

export const mono = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'monospace',
});

export const radius = { card: 20, pill: 999, chip: 999 };
export const spacing = { xs: 6, sm: 10, md: 16, lg: 24, xl: 32 };
