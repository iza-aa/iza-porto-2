import { describe, expect, it } from "vitest";

import { metadata } from "./layout";

describe("root layout metadata", () => {
  it("introduces IZA BLANK, not the retired typography generator", () => {
    expect(metadata.title).toBe(
      "IZA BLANK — Mold, paint, and export your own 3D figure",
    );
    expect(metadata.description).toBe(
      "An online generator for one-of-one 3D designer-toy figures. Mold a shape, paint it, and export it — right in your browser.",
    );
  });
});
