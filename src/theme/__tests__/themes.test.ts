/// <reference types="jest" />
import { hexToRgb } from '@/features/color/colorUtils';
import {
  PALETTES,
  THEME_CSS_VARS,
  contrastRatio,
  rgbTriplet,
  themeCssVariables,
  type ThemeColors,
  type ThemeScheme,
} from '../themes';

const SCHEMES: ThemeScheme[] = ['light', 'dark'];
const EXPECTED_KEYS: (keyof ThemeColors)[] = [
  'bg',
  'surface',
  'elevated',
  'line',
  'accent',
  'accentSoft',
  'ink',
  'muted',
  'danger',
  'success',
  'heart',
];

describe('theme palettes', () => {
  it('містять усі кольорові токени в обох темах', () => {
    SCHEMES.forEach((scheme) => {
      const palette = PALETTES[scheme];
      EXPECTED_KEYS.forEach((key) => {
        expect(palette[key]).toMatch(/^#[0-9A-F]{6}$/i);
      });
      expect(Object.keys(palette).sort()).toEqual([...EXPECTED_KEYS].sort());
    });
  });

  it('мають достатній контраст тексту та приглушеного тексту на фоні', () => {
    SCHEMES.forEach((scheme) => {
      const palette = PALETTES[scheme];
      expect(contrastRatio(palette.ink, palette.bg)).toBeGreaterThanOrEqual(7);
      expect(contrastRatio(palette.muted, palette.bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(palette.ink, palette.surface)).toBeGreaterThanOrEqual(7);
      expect(contrastRatio(palette.muted, palette.surface)).toBeGreaterThanOrEqual(4.5);
    });
  });

  it('мають достатній контраст білого тексту на акцентних кнопках', () => {
    SCHEMES.forEach((scheme) => {
      const palette = PALETTES[scheme];
      expect(contrastRatio('#FFFFFF', palette.accent)).toBeGreaterThanOrEqual(4);
    });
  });
});

describe('theme CSS variables', () => {
  it('rgbTriplet перетворює HEX у формат rgb() для NativeWind', () => {
    expect(rgbTriplet('#0B0B12')).toBe('11 11 18');
    expect(rgbTriplet('#8B5CF6')).toBe('139 92 246');
    expect(rgbTriplet('#FFFFFF')).toBe('255 255 255');
  });

  it('themeCssVariables повертає змінні для кожного токена палітри', () => {
    SCHEMES.forEach((scheme) => {
      const vars = themeCssVariables(scheme);
      const palette = PALETTES[scheme];
      EXPECTED_KEYS.forEach((key) => {
        const cssVar = THEME_CSS_VARS[key];
        expect(cssVar.startsWith('--color-')).toBe(true);
        const { r, g, b } = hexToRgb(palette[key]);
        expect(vars[cssVar]).toBe(`${r} ${g} ${b}`);
      });
      expect(Object.keys(vars)).toHaveLength(EXPECTED_KEYS.length);
    });
  });

  it('світла та темна палітри відрізняються фоном і текстом', () => {
    expect(PALETTES.light.bg).not.toBe(PALETTES.dark.bg);
    expect(PALETTES.light.ink).not.toBe(PALETTES.dark.ink);
  });
});
