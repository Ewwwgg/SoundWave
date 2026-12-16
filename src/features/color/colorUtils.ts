export type Rgb = {
  r: number;
  g: number;
  b: number;
};

const FALLBACK_COLOR = '#8B5CF6';

export function clampChannel(value: number): number {
  return Math.min(255, Math.max(0, Math.round(value)));
}

export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (value: number) => clampChannel(value).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

export function hexToRgb(hex: string): Rgb {
  const normalized = hex.replace('#', '');
  const full =
    normalized.length === 3
      ? normalized
          .split('')
          .map((char) => char + char)
          .join('')
      : normalized;
  const value = Number.parseInt(full.slice(0, 6), 16);
  if (Number.isNaN(value)) {
    return { r: 139, g: 92, b: 246 };
  }
  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  };
}

export function adjustHex(hex: string, amount: number): string {
  const { r, g, b } = hexToRgb(hex);
  const factor = Math.max(-1, Math.min(1, amount));
  if (factor >= 0) {
    return rgbToHex(
      r + (255 - r) * factor,
      g + (255 - g) * factor,
      b + (255 - b) * factor,
    );
  }
  return rgbToHex(r * (1 + factor), g * (1 + factor), b * (1 + factor));
}

export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

export function dominantHexFromPixels(
  data: Uint8Array | Uint8ClampedArray | Uint16Array,
  channels: number,
): string {
  const step = Math.max(1, channels);
  const maxValue = data instanceof Uint16Array ? 65535 : 255;

  let weightSum = 0;
  let weightedR = 0;
  let weightedG = 0;
  let weightedB = 0;
  let plainCount = 0;
  let plainR = 0;
  let plainG = 0;
  let plainB = 0;

  for (let i = 0; i + step <= data.length; i += step) {
    let r: number;
    let g: number;
    let b: number;

    if (step <= 2) {
      const gray = (Number(data[i]) / maxValue) * 255;
      r = gray;
      g = gray;
      b = gray;
    } else {
      r = (Number(data[i]) / maxValue) * 255;
      g = (Number(data[i + 1]) / maxValue) * 255;
      b = (Number(data[i + 2]) / maxValue) * 255;
    }

    if (step >= 4) {
      const alpha = (Number(data[i + 3]) / maxValue) * 255;
      if (alpha < 128) {
        continue;
      }
    }

    plainCount += 1;
    plainR += r;
    plainG += g;
    plainB += b;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    if (max < 28 || min > 232) {
      continue;
    }
    const saturation = (max - min) / 255;
    const lightness = (max + min) / 510;
    const weight = 0.25 + saturation * 1.75 - Math.abs(lightness - 0.5) * 0.55;
    if (weight <= 0) {
      continue;
    }
    weightSum += weight;
    weightedR += r * weight;
    weightedG += g * weight;
    weightedB += b * weight;
  }

  if (weightSum > 0) {
    return rgbToHex(weightedR / weightSum, weightedG / weightSum, weightedB / weightSum);
  }
  if (plainCount > 0) {
    return rgbToHex(plainR / plainCount, plainG / plainCount, plainB / plainCount);
  }
  return FALLBACK_COLOR;
}
