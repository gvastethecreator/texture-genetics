import { describe, expect, it } from "vitest";
import {
  computeSignature,
  DUPLICATE_DISTANCE,
  isFlat,
  SIGNATURE_GRID,
  signatureDistance,
} from "@/core/logic/imageSignature";

const image = (pixel: (x: number, y: number) => [number, number, number]) => {
  const rgba = new Uint8ClampedArray(SIGNATURE_GRID * SIGNATURE_GRID * 4);
  for (let y = 0; y < SIGNATURE_GRID; y += 1) {
    for (let x = 0; x < SIGNATURE_GRID; x += 1) {
      rgba.set([...pixel(x, y), 255], (y * SIGNATURE_GRID + x) * 4);
    }
  }
  return computeSignature(rgba);
};

describe("image signature", () => {
  it("flags solid fills as flat and patterned images as not flat", () => {
    expect(isFlat(image(() => [230, 200, 40]))).toBe(true);
    expect(isFlat(image((x, y) => ((x + y) % 2 ? [0, 0, 0] : [255, 255, 255])))).toBe(false);
  });

  it("separates distinct images and matches identical ones", () => {
    const checker = image((x, y) => ((x + y) % 2 ? [20, 40, 200] : [240, 240, 255]));
    const same = image((x, y) => ((x + y) % 2 ? [20, 40, 200] : [240, 240, 255]));
    const warm = image((x, y) => ((x + y) % 2 ? [200, 60, 10] : [255, 230, 120]));
    expect(signatureDistance(checker, same)).toBe(0);
    expect(signatureDistance(checker, warm)).toBeGreaterThan(DUPLICATE_DISTANCE);
  });
});
