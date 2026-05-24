import { fonts, fontSize, palette, radii, density, type Density } from './tokens';

export interface ThemeColors {
  bg: string;
  bgElev: string;
  surface: string;
  surface2: string;
  surface3: string;
  border: string;
  borderStrong: string;
  text: string;
  text2: string;
  text3: string;
  text4: string;
  grid: string;
  hover: string;
  shadow: string;
}

export const darkColors: ThemeColors = {
  bg: '#0a0a0b',
  bgElev: '#111114',
  surface: '#141418',
  surface2: '#1a1a1f',
  surface3: '#22222a',
  border: '#232328',
  borderStrong: '#2d2d35',
  text: '#f5f5f7',
  text2: '#a5a5b0',
  text3: '#6b6b76',
  text4: '#4a4a52',
  grid: 'rgba(255, 255, 255, 0.04)',
  hover: 'rgba(255, 255, 255, 0.03)',
  shadow:
    '0 1px 0 rgba(255, 255, 255, 0.03) inset, 0 8px 24px rgba(0, 0, 0, 0.4)',
};

export const lightColors: ThemeColors = {
  bg: '#fafaf9',
  bgElev: '#ffffff',
  surface: '#ffffff',
  surface2: '#f5f5f4',
  surface3: '#ececeb',
  border: '#e7e7e4',
  borderStrong: '#d4d4d0',
  text: '#0a0a0b',
  text2: '#57575f',
  text3: '#8a8a92',
  text4: '#b8b8bc',
  grid: 'rgba(0, 0, 0, 0.045)',
  hover: 'rgba(0, 0, 0, 0.025)',
  shadow:
    '0 1px 0 rgba(0, 0, 0, 0.02) inset, 0 4px 16px rgba(0, 0, 0, 0.06)',
};

export interface AppTheme {
  mode: 'light' | 'dark';
  density: Density;
  accent: string;
  accentStrong: string;
  accentSoft: string;
  accentLine: string;
  colors: ThemeColors;
  positive: string;
  positiveSoft: string;
  negative: string;
  negativeSoft: string;
  warning: string;
  fonts: typeof fonts;
  fontSize: typeof fontSize;
  radii: typeof radii;
  spacing: (typeof density)[Density];
}

/** Build accent variants from a base hex */
export function buildAccentVariants(hex: string) {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return {
    accent: hex,
    accentStrong: `rgb(${Math.max(0, r - 16)}, ${Math.max(0, g - 16)}, ${Math.max(0, b - 16)})`,
    accentSoft: `rgba(${r}, ${g}, ${b}, 0.12)`,
    accentLine: `rgba(${r}, ${g}, ${b}, 0.32)`,
  };
}

export function buildTheme(
  mode: 'light' | 'dark',
  densityKey: Density,
  accentHex: string,
): AppTheme {
  return {
    mode,
    density: densityKey,
    ...buildAccentVariants(accentHex),
    colors: mode === 'dark' ? darkColors : lightColors,
    positive: palette.semantic.positive,
    positiveSoft: 'rgba(74, 222, 128, 0.12)',
    negative: palette.semantic.negative,
    negativeSoft: 'rgba(251, 113, 133, 0.12)',
    warning: palette.semantic.warning,
    fonts,
    fontSize,
    radii,
    spacing: density[densityKey],
  };
}
