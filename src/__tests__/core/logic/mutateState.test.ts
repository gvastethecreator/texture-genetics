import { describe, expect, it } from "vitest";
import { mutateState } from "@/core/logic/randomizer";
import { mockAppState } from "@/__tests__/helpers";

describe("mutateState", () => {
  it("returns in-range siblings without touching the parent document", () => {
    const parent = mockAppState();
    const snapshot = JSON.stringify(parent);

    for (let i = 0; i < 50; i += 1) {
      const child = mutateState(parent, 0.8);
      expect(child).not.toBe(parent);
      expect(child.params.scale).toBeGreaterThanOrEqual(0.1);
      expect(child.params.scale).toBeLessThanOrEqual(10);
      expect(child.params.factor).toBeGreaterThanOrEqual(0);
      expect(child.params.factor).toBeLessThanOrEqual(1);
      expect(child.params.palette).toHaveLength(8);
      expect(child.params.palette.some((entry) => entry.enabled)).toBe(true);
    }
    expect(JSON.stringify(parent)).toBe(snapshot);
  });
});
