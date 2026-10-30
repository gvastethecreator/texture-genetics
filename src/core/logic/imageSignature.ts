/**
 * Tiny perceptual fingerprint of a rendered texture: a coarse grid of luma and two
 * opponent-color channels. Cheap enough to compare every thumbnail with every other.
 */
export const SIGNATURE_GRID = 16;

export interface ImageSignature {
  /** Per cell: luma, red-green, yellow-blue, all in 0-1 units. */
  cells: Float32Array;
  /** Standard deviation of luma plus chroma across cells; ~0 means a flat image. */
  spread: number;
}

/** `rgba` must be a SIGNATURE_GRID x SIGNATURE_GRID RGBA buffer. */
export const computeSignature = (rgba: Uint8ClampedArray): ImageSignature => {
  const count = SIGNATURE_GRID * SIGNATURE_GRID;
  const cells = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    const r = rgba[i * 4] / 255;
    const g = rgba[i * 4 + 1] / 255;
    const b = rgba[i * 4 + 2] / 255;
    cells[i * 3] = 0.299 * r + 0.587 * g + 0.114 * b;
    cells[i * 3 + 1] = r - g;
    cells[i * 3 + 2] = (r + g) / 2 - b;
  }
  let spread = 0;
  for (let channel = 0; channel < 3; channel += 1) {
    let mean = 0;
    for (let i = 0; i < count; i += 1) mean += cells[i * 3 + channel];
    mean /= count;
    let variance = 0;
    for (let i = 0; i < count; i += 1) variance += (cells[i * 3 + channel] - mean) ** 2;
    spread += Math.sqrt(variance / count);
  }
  return { cells, spread };
};

/** Mean per-cell color difference, 0 for identical images. */
export const signatureDistance = (a: ImageSignature, b: ImageSignature): number => {
  let total = 0;
  for (let i = 0; i < a.cells.length; i += 3) {
    total +=
      Math.abs(a.cells[i] - b.cells[i]) +
      0.5 * (Math.abs(a.cells[i + 1] - b.cells[i + 1]) + Math.abs(a.cells[i + 2] - b.cells[i + 2]));
  }
  return total / (a.cells.length / 3);
};

/** Below this spread a texture reads as a solid fill. */
export const FLAT_SPREAD = 0.05;
/** Below this distance two thumbnails read as the same texture. */
export const DUPLICATE_DISTANCE = 0.15;

export const isFlat = (signature: ImageSignature) => signature.spread < FLAT_SPREAD;
