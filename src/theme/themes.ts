import { hexToRgb } from '@/features/color/colorUtils';

export type ThemeScheme = 'light' | 'dark';
export type ThemePreference = 'system' | 'light' | 'dark';

export type ThemeColors = {
  bg: string;
  surface: string;
  elevated: string;
  line: string;
  accent: string;
  accentSoft: string;
  ink: string;
  muted: string;
  danger: string;
  success: string;
  heart: string;
};

export const PALETTES: Record<ThemeScheme, ThemeColors> = {
  dark: {
    bg: '#0B0B12',
    surface: '#15151F',
    elevated: '#1E1E2C',
    line: '#2A2A3C',
    accent: '#8B5CF6',
    accentSoft: '#C4B5FD',
    ink: '#F5F3FF',
    muted: '#9AA0B4',
    danger: '#F87171',
    success: '#34D399',
    heart: '#F472B6',
  },
  light: {
    bg: '#F5F3FB',
    surface: '#FFFFFF',
    elevated: '#EAE6F6',
    line: '#D7D2E8',
    accent: '#7C3AED',
    accentSoft: '#6D28D9',
    ink: '#17141F',
    muted: '#5E5972',
    danger: '#DC2626',
    success: '#047857',
    heart: '#DB2777',
  },
};

export const THEME_CSS_VARS: Record<keyof ThemeColors, string> = {
  bg: '--color-bg',
  surface: '--color-surface',
  elevated: '--color-elevated',
  line: '--color-line',
  accent: '--color-accent',
  accentSoft: '--color-accent-soft',
  ink: '--color-ink',
  muted: '--color-muted',
  danger: '--color-danger',
  success: '--color-success',
  heart: '--color-heart',
};

export function rgbTriplet(hex: string): string {
  const { r, g, b } = hexToRgb(hex);
  return `${r} ${g} ${b}`;
}

export function themeCssVariables(scheme: ThemeScheme): Record<string, string> {
  const palette = PALETTES[scheme];
  const result: Record<string, string> = {};
  (Object.keys(THEME_CSS_VARS) as (keyof ThemeColors)[]).forEach((key) => {
    result[THEME_CSS_VARS[key]] = rgbTriplet(palette[key]);
  });
  return result;
}

function channelLuminance(value: number): number {
  const channel = value / 255;
  return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

export function wcagLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return (
    0.2126 * channelLuminance(r) +
    0.7152 * channelLuminance(g) +
    0.0722 * channelLuminance(b)
  );
}

export function contrastRatio(foregroundHex: string, backgroundHex: string): number {
  const luminanceA = wcagLuminance(foregroundHex);
  const luminanceB = wcagLuminance(backgroundHex);
  const lighter = Math.max(luminanceA, luminanceB);
  const darker = Math.min(luminanceA, luminanceB);
  return (lighter + 0.05) / (darker + 0.05);
}
