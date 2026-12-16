/// <reference types="jest" />
import {
  formatBytes,
  formatDurationHuman,
  formatPublishedDate,
  formatRelativeTime,
  formatTime,
} from '../format';

describe('formatTime', () => {
  it('форматує хвилини та секунди', () => {
    expect(formatTime(0)).toBe('0:00');
    expect(formatTime(65)).toBe('1:05');
    expect(formatTime(3599)).toBe('59:59');
  });

  it('форматує години', () => {
    expect(formatTime(3600)).toBe('1:00:00');
    expect(formatTime(3725)).toBe('1:02:05');
  });

  it('безпечно обробляє некоректні значення', () => {
    expect(formatTime(-10)).toBe('0:00');
    expect(formatTime(Number.NaN)).toBe('0:00');
  });
});

describe('formatDurationHuman', () => {
  it('форматує секунди, хвилини та години', () => {
    expect(formatDurationHuman(45)).toBe('45 с');
    expect(formatDurationHuman(125)).toBe('2 хв 5 с');
    expect(formatDurationHuman(3720)).toBe('1 год 2 хв');
    expect(formatDurationHuman(-1)).toBe('0 с');
  });
});

describe('formatPublishedDate', () => {
  it('форматує дату українською', () => {
    expect(formatPublishedDate(Date.UTC(2026, 11, 16, 12, 0, 0))).toContain('2026');
    expect(formatPublishedDate(Date.UTC(2026, 0, 5, 12, 0, 0))).toContain('січня');
  });
});

describe('formatRelativeTime', () => {
  const now = Date.UTC(2026, 11, 16, 12, 0, 0);

  it('повертає відносний час', () => {
    expect(formatRelativeTime(now - 30 * 1000, now)).toBe('щойно');
    expect(formatRelativeTime(now - 5 * 60 * 1000, now)).toBe('5 хв тому');
    expect(formatRelativeTime(now - 3 * 3600 * 1000, now)).toBe('3 год тому');
    expect(formatRelativeTime(now - 2 * 86400 * 1000, now)).toBe('2 дн. тому');
  });

  it('для давніх дат повертає повну дату', () => {
    expect(formatRelativeTime(now - 30 * 86400 * 1000, now)).toBe(
      formatPublishedDate(now - 30 * 86400 * 1000),
    );
  });
});

describe('formatBytes', () => {
  it('форматує розмір файлу', () => {
    expect(formatBytes(0)).toBe('0 Б');
    expect(formatBytes(512)).toBe('512 Б');
    expect(formatBytes(2048)).toBe('2 КБ');
    expect(formatBytes(5 * 1024 * 1024)).toBe('5.0 МБ');
  });
});
