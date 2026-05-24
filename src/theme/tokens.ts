/**
 * Design tokens — single source of truth for colors, spacing, type.
 * Theme objects are composed from these tokens in `themes.ts`.
 */

export const palette = {
  // Brand accents (configurable per user later)
  accent: {
    periwinkle: '#7C9CFF',
    mint: '#4ADE80',
    amber: '#FBBF24',
    rose: '#F472B6',
    lavender: '#A78BFA',
  },
  semantic: {
    positive: '#4ADE80',
    negative: '#FB7185',
    warning: '#FBBF24',
  },
  category: {
    rec: '#7C9CFF',
    imp: '#FB7185',
    sof: '#A78BFA',
    mkt: '#FBBF24',
    esc: '#4ADE80',
    edu: '#22D3EE',
    ali: '#F472B6',
    tra: '#94A3B8',
    inv: '#64D2A8',
  },
} as const;

export const radii = {
  sm: '6px',
  md: '10px',
  lg: '14px',
  pill: '999px',
} as const;

export const fonts = {
  sans: '"Geist", -apple-system, "Helvetica Neue", sans-serif',
  mono: '"JetBrains Mono", ui-monospace, monospace',
} as const;

export const fontSize = {
  xs: '11px',
  sm: '12px',
  md: '13px',
  base: '14px',
  lg: '16px',
  xl: '20px',
  '2xl': '24px',
  '3xl': '28px',
  '4xl': '36px',
  '5xl': '42px',
} as const;

export const density = {
  compact:     { padCard: '18px', padRow: '12px', gapGrid: '14px', textNum: '28px' },
  comfortable: { padCard: '28px', padRow: '18px', gapGrid: '20px', textNum: '36px' },
  spacious:    { padCard: '32px', padRow: '22px', gapGrid: '24px', textNum: '42px' },
} as const;

export type Density = keyof typeof density;
export type AccentKey = keyof typeof palette.accent;
