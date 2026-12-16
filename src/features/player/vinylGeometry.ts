export const VINYL_COVER_RATIO = 0.64;
export const VINYL_HOLE_RATIO = 0.14;
export const VINYL_GROOVE_RATIOS = [0.28, 0.5, 0.72, 0.92] as const;

export type VinylGroove = {
  ratio: number;
  diameter: number;
  inset: number;
};

export type VinylGeometry = {
  size: number;
  coverSize: number;
  coverInset: number;
  holeSize: number;
  holeInset: number;
  grooves: VinylGroove[];
  grooveWidth: number;
  holeBorderWidth: number;
  rimBorderWidth: number;
};

export function getVinylGeometry(size: number): VinylGeometry {
  const safeSize = Math.max(0, size);
  const coverSize = safeSize * VINYL_COVER_RATIO;
  const coverInset = (safeSize - coverSize) / 2;
  const holeSize = safeSize * VINYL_HOLE_RATIO;
  const holeInset = (safeSize - holeSize) / 2;
  const grooves = VINYL_GROOVE_RATIOS.map((ratio) => {
    const diameter = coverSize + (safeSize - coverSize) * ratio;
    return { ratio, diameter, inset: (safeSize - diameter) / 2 };
  });
  return {
    size: safeSize,
    coverSize,
    coverInset,
    holeSize,
    holeInset,
    grooves,
    grooveWidth: Math.max(1, safeSize * 0.018),
    holeBorderWidth: Math.max(1, safeSize * 0.008),
    rimBorderWidth: Math.max(1, safeSize * 0.012),
  };
}
