/// <reference types="jest" />
import {
  SEEK_STEP_SECONDS,
  clampSeek,
  clampToDuration,
  isAtEnd,
  progressOf,
} from '../playbackMath';

describe('playbackMath', () => {
  it('SEEK_STEP_SECONDS дорівнює 15', () => {
    expect(SEEK_STEP_SECONDS).toBe(15);
  });

  it('clampToDuration обмежує значення знизу нулем і зверху тривалістю', () => {
    expect(clampToDuration(-5, 100)).toBe(0);
    expect(clampToDuration(0, 100)).toBe(0);
    expect(clampToDuration(42, 100)).toBe(42);
    expect(clampToDuration(150, 100)).toBe(100);
    expect(clampToDuration(Number.NaN, 100)).toBe(0);
    expect(clampToDuration(42, 0)).toBe(42);
  });

  it('clampSeek перемотує на 15 с вперед і назад у межах тривалості', () => {
    expect(clampSeek(30, SEEK_STEP_SECONDS, 100)).toBe(45);
    expect(clampSeek(30, -SEEK_STEP_SECONDS, 100)).toBe(15);
    expect(clampSeek(5, -SEEK_STEP_SECONDS, 100)).toBe(0);
    expect(clampSeek(95, SEEK_STEP_SECONDS, 100)).toBe(100);
  });

  it('clampSeek коректно працює з некоректним поточним часом і невідомою тривалістю', () => {
    expect(clampSeek(Number.NaN, 15, 100)).toBe(15);
    expect(clampSeek(30, 15, 0)).toBe(45);
    expect(clampSeek(-20, 15, 100)).toBe(0);
  });

  it('progressOf повертає частку 0..1', () => {
    expect(progressOf(0, 100)).toBe(0);
    expect(progressOf(50, 100)).toBeCloseTo(0.5);
    expect(progressOf(200, 100)).toBe(1);
    expect(progressOf(-10, 100)).toBe(0);
    expect(progressOf(10, 0)).toBe(0);
    expect(progressOf(Number.NaN, 100)).toBe(0);
  });

  it('isAtEnd враховує допуск', () => {
    expect(isAtEnd(99.8, 100)).toBe(true);
    expect(isAtEnd(99.4, 100)).toBe(false);
    expect(isAtEnd(100, 100, 0)).toBe(true);
    expect(isAtEnd(10, 0)).toBe(false);
  });
});
