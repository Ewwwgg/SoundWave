/// <reference types="jest" />
import { getVinylGeometry, VINYL_GROOVE_RATIOS } from '../vinylGeometry';

describe('getVinylGeometry', () => {
  it('будує круглу пластинку: обкладинка всередині, отвір по центру, дорожки в обідку', () => {
    const geometry = getVinylGeometry(280);

    expect(geometry.size).toBe(280);
    expect(geometry.coverSize).toBeCloseTo(179.2);
    expect(geometry.coverInset).toBeCloseTo((280 - 179.2) / 2);

    // Отвір по центру і менший за обкладинку.
    expect(geometry.holeInset + geometry.holeSize / 2).toBeCloseTo(140);
    expect(geometry.holeSize).toBeLessThan(geometry.coverSize);

    // Дорожки концентричні, між обкладинкою та зовнішнім краєм диска.
    expect(geometry.grooves).toHaveLength(VINYL_GROOVE_RATIOS.length);
    for (const groove of geometry.grooves) {
      expect(groove.diameter).toBeGreaterThan(geometry.coverSize);
      expect(groove.diameter).toBeLessThan(geometry.size);
      expect(groove.inset + groove.diameter / 2).toBeCloseTo(140);
    }
    const diameters = geometry.grooves.map((groove) => groove.diameter);
    expect([...diameters].sort((a, b) => a - b)).toEqual(diameters);
  });

  it('масштабується для міні-плеєра 44px без нульових товщин', () => {
    const geometry = getVinylGeometry(44);

    expect(geometry.size).toBe(44);
    expect(geometry.coverSize).toBeCloseTo(28.16);
    expect(geometry.holeSize).toBeCloseTo(6.16);
    expect(geometry.grooveWidth).toBeGreaterThanOrEqual(1);
    expect(geometry.holeBorderWidth).toBeGreaterThanOrEqual(1);
    expect(geometry.rimBorderWidth).toBeGreaterThanOrEqual(1);
    for (const groove of geometry.grooves) {
      expect(groove.inset).toBeGreaterThan(0);
    }
  });

  it('безпечно обробляє нульовий і від’ємний розмір', () => {
    expect(getVinylGeometry(0).size).toBe(0);
    expect(getVinylGeometry(-10).size).toBe(0);
  });
});
