/// <reference types="jest" />
import { computeGridItemWidth } from '../grid';

describe('computeGridItemWidth', () => {
  it('розподіляє ширину контейнера на дві колонки з однаковими відступами', () => {
    for (const windowWidth of [320, 375, 390, 430, 768]) {
      const containerWidth = windowWidth - 40;
      const gap = 16;
      const width = computeGridItemWidth(containerWidth, 2, gap);

      expect(width).toBeGreaterThan(0);
      expect(width * 2 + gap).toBeCloseTo(containerWidth);
    }
    expect(computeGridItemWidth(350, 2, 16)).toBeCloseTo(167);
  });

  it('працює для іншої кількості колонок і некоректних значень', () => {
    expect(computeGridItemWidth(330, 3, 15)).toBeCloseTo(100);
    expect(computeGridItemWidth(0, 2, 16)).toBe(0);
    expect(computeGridItemWidth(-100, 2, 16)).toBe(0);
    expect(computeGridItemWidth(Number.NaN, 2, 16)).toBe(0);
    expect(computeGridItemWidth(100, 0, 16)).toBe(0);
    expect(computeGridItemWidth(10, 2, 16)).toBe(0);
  });
});
