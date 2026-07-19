import { describe, expect, it } from "vitest";

import { applyTone, relativeLuminance } from "./luminance";

describe("relativeLuminance", () => {
  it("maps black and white to the luminance bounds", () => {
    expect(relativeLuminance(0, 0, 0)).toBe(0);
    expect(relativeLuminance(255, 255, 255)).toBe(1);
  });

  it("linearizes sRGB before calculating luminance", () => {
    expect(relativeLuminance(128, 128, 128)).toBeCloseTo(0.21586, 5);
  });

  it("composites transparent pixels onto a white background", () => {
    expect(relativeLuminance(0, 0, 0, 0)).toBe(1);
    expect(relativeLuminance(0, 0, 0, 128)).toBeCloseTo(0.21223, 4);
  });
});

describe("applyTone", () => {
  it("keeps luminance unchanged with neutral settings", () => {
    expect(
      applyTone(0.42, { brightness: 0, contrast: 1, gamma: 1 }),
    ).toBeCloseTo(0.42);
  });

  it("applies brightness, contrast, and gamma in a stable order", () => {
    expect(
      applyTone(0.5, { brightness: 0.2, contrast: 1, gamma: 1 }),
    ).toBeCloseTo(0.7);
    expect(
      applyTone(0.25, { brightness: 0, contrast: 2, gamma: 1 }),
    ).toBe(0);
    expect(
      applyTone(0.25, { brightness: 0, contrast: 1, gamma: 2 }),
    ).toBeCloseTo(0.5);
  });

  it("clamps output and rejects invalid gamma", () => {
    expect(
      applyTone(0.9, { brightness: 0.5, contrast: 1, gamma: 1 }),
    ).toBe(1);
    expect(() =>
      applyTone(0.5, { brightness: 0, contrast: 1, gamma: 0 }),
    ).toThrow("Gamma must be greater than zero.");
  });
});
