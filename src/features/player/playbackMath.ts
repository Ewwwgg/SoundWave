export const SEEK_STEP_SECONDS = 15;

export function clampToDuration(value: number, duration: number): number {
  if (!Number.isFinite(value) || value <= 0) {
    return 0;
  }
  if (!Number.isFinite(duration) || duration <= 0) {
    return value;
  }
  return Math.min(value, duration);
}

export function clampSeek(currentTime: number, delta: number, duration: number): number {
  const base = Number.isFinite(currentTime) ? currentTime : 0;
  return clampToDuration(base + delta, duration);
}

export function progressOf(currentTime: number, duration: number): number {
  if (!Number.isFinite(currentTime) || !Number.isFinite(duration) || duration <= 0) {
    return 0;
  }
  return Math.min(1, Math.max(0, currentTime / duration));
}

export function isAtEnd(currentTime: number, duration: number, tolerance = 0.5): boolean {
  return duration > 0 && currentTime >= duration - tolerance;
}
