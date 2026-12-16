/// <reference types="jest" />
import {
  adjustHex,
  dominantHexFromPixels,
  hexToRgb,
  relativeLuminance,
  rgbToHex,
} from '../colorUtils';

describe('colorUtils', () => {
  it('конвертує RGB у HEX і назад', () => {
    expect(rgbToHex(139, 92, 246)).toBe('#8B5CF6');
    expect(rgbToHex(300, -10, 0)).toBe('#FF0000');
    expect(hexToRgb('#8B5CF6')).toEqual({ r: 139, g: 92, b: 246 });
    expect(hexToRgb('#fff')).toEqual({ r: 255, g: 255, b: 255 });
    expect(hexToRgb('invalid')).toEqual({ r: 139, g: 92, b: 246 });
  });

  it('adjustHex освітлює та затемнює колір', () => {
    expect(relativeLuminance(adjustHex('#336699', 0.3))).toBeGreaterThan(
      relativeLuminance('#336699'),
    );
    expect(relativeLuminance(adjustHex('#336699', -0.3))).toBeLessThan(
      relativeLuminance('#336699'),
    );
    expect(adjustHex('#8B5CF6', 0)).toBe('#8B5CF6');
  });

  it('обирає насичений домінантний колір серед сірих пікселів (RGBA)', () => {
    const pixels = new Uint8Array([
      128, 128, 128, 255,
      140, 140, 140, 255,
      120, 120, 120, 255,
      30, 90, 220, 255,
      40, 100, 230, 255,
    ]);
    const result = dominantHexFromPixels(pixels, 4);
    const { b } = hexToRgb(result);
    const { r } = hexToRgb(result);
    expect(b).toBeGreaterThan(r + 60);
  });

  it('ігнорує прозорі пікселі', () => {
    const pixels = new Uint8Array([
      255, 0, 0, 0,
      0, 200, 0, 255,
      0, 190, 20, 255,
    ]);
    const result = dominantHexFromPixels(pixels, 4);
    const { r, g } = hexToRgb(result);
    expect(g).toBeGreaterThan(r + 80);
  });

  it('підтримує RGB без альфа-каналу та градації сірого', () => {
    const rgb = new Uint8Array([10, 20, 200, 20, 30, 210]);
    expect(hexToRgb(dominantHexFromPixels(rgb, 3)).b).toBeGreaterThan(150);

    const gray = new Uint8Array([120, 120]);
    const grayHex = dominantHexFromPixels(gray, 1);
    const grayRgb = hexToRgb(grayHex);
    expect(grayRgb.r).toBe(grayRgb.g);
    expect(grayRgb.g).toBe(grayRgb.b);
  });

  it('повертає середній колір для чорно-білих зображень і фолбек для порожніх даних', () => {
    const grayscale = new Uint8Array([0, 0, 0, 255, 255, 255, 255, 255]);
    const averaged = hexToRgb(dominantHexFromPixels(grayscale, 4));
    expect(averaged.r).toBeGreaterThan(110);
    expect(averaged.r).toBeLessThan(145);

    expect(dominantHexFromPixels(new Uint8Array(), 4)).toBe('#8B5CF6');
  });
});
