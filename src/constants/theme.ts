import '@/global.css';

import { Platform } from 'react-native';

import { settings, type AccentName } from '@/lib/settings';

export const ACCENTS: Record<AccentName, { label: string; dark: string; light: string }> = {
  lime: { label: 'Lime', dark: '#D9EFA0', light: '#4F7A12' },
  bright: { label: 'Bright lime', dark: '#C4F25B', light: '#3F7D0A' },
  blue: { label: 'Blue', dark: '#A9CDF5', light: '#1F5FA8' },
  orange: { label: 'Orange', dark: '#FFBE7D', light: '#A84B08' },
  pink: { label: 'Pink', dark: '#F5B0DA', light: '#A12E74' },
};

const { darkMode, accent } = settings.get();
// A restored backup could name an accent that doesn't exist.
const accentColor = (ACCENTS[accent] ?? ACCENTS.lime)[darkMode ? 'dark' : 'light'];

/** Read once when the app starts. Changing the appearance reloads the app. */
export const Colors = {
  accent: accentColor,
  /** Badge and highlight background: the accent at low strength. */
  accentSoft: `${accentColor}26`,
  ...(darkMode
    ? {
        background: '#101010',
        surface: '#1A1A1A',
        text: '#F5F5F5',
        muted: '#888888',
        /** Icon tiles, progress tracks and unselected chips. */
        raised: '#2A2A2A',
        border: '#262626',
        onAccent: '#101010',
        protein: '#A9CDF5',
        carbs: '#F2DC6B',
        fat: '#E08FD0',
        fibre: '#8FD98A',
        trophy: '#FFC93C',
        danger: '#FF7A7D',
      }
    : {
        background: '#F5F5F5',
        surface: '#FFFFFF',
        text: '#101010',
        muted: '#6B6B6B',
        raised: '#E8E8E8',
        border: '#E2E2E2',
        onAccent: '#FFFFFF',
        protein: '#3E82C9',
        carbs: '#C29A0B',
        fat: '#B8489F',
        fibre: '#2F8A3C',
        trophy: '#E0A100',
        danger: '#C4282E',
      }),
};

export type ThemeColor = keyof typeof Colors;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
