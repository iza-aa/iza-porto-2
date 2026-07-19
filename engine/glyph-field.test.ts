import { describe, expect, it } from "vitest";

import { buildGlyphField, normalizeText } from "./glyph-field";
import type { GridSample, SampleGridResult } from "./types";

function grid(samples: Array<Pick<GridSample, "luminance" | "edge">>): SampleGridResult {
  return {
    columns: samples.length,
    rows: 1,
    samples: samples.map((sample, column) => ({
      column,
      row: 0,
      ...sample,
    })),
  };
}

describe("normalizeText", () => {
  it("uses a visible fallback for empty input", () => {
    expect(normalizeText("   \n\t  ")).toEqual(Array.from("TYPEFIELD"));
  });

  it("collapses repeated whitespace without removing word boundaries", () => {
    expect(normalizeText("  Every   image\nhas a language  ").join(""))
      .toBe("Every image has a language");
  });

  it("keeps extended grapheme clusters intact", () => {
    expect(normalizeText("A 👨‍👩‍👧‍👦 B")).toEqual(["A", " ", "👨‍👩‍👧‍👦", " ", "B"]);
  });
});

describe("buildGlyphField", () => {
  it("assigns more ink to dark samples than light samples", () => {
    const field = buildGlyphField(
      grid([
        { luminance: 0, edge: 0 },
        { luminance: 1, edge: 0 },
      ]),
      "AB",
    );

    expect(field.cells[0]?.ink).toBeGreaterThan(field.cells[1]?.ink ?? 0);
    expect(field.cells[0]?.scale).toBeGreaterThan(field.cells[1]?.scale ?? 0);
  });

  it("cycles through source-text graphemes in reading order", () => {
    const field = buildGlyphField(
      grid(Array.from({ length: 5 }, () => ({ luminance: 0.5, edge: 0 }))),
      "A B",
    );

    expect(field.cells.map((cell) => cell.glyph)).toEqual(["A", " ", "B", "A", " "]);
  });

  it("adds edge emphasis without exceeding full ink", () => {
    const withoutEdge = buildGlyphField(
      grid([{ luminance: 0.8, edge: 0.6 }]),
      "A",
      { edgeEmphasis: 0 },
    );
    const withEdge = buildGlyphField(
      grid([{ luminance: 0.8, edge: 0.6 }]),
      "A",
      { edgeEmphasis: 2 },
    );

    expect(withEdge.cells[0]?.ink).toBeGreaterThan(withoutEdge.cells[0]?.ink ?? 0);
    expect(withEdge.cells[0]?.ink).toBeLessThanOrEqual(1);
  });

  it("reverses tonal mapping when inverted", () => {
    const source = grid([
      { luminance: 0, edge: 0 },
      { luminance: 1, edge: 0 },
    ]);
    const normal = buildGlyphField(source, "AB");
    const inverted = buildGlyphField(source, "AB", { invert: true });

    expect(normal.cells.map((cell) => cell.ink)).toEqual([1, 0]);
    expect(inverted.cells.map((cell) => cell.ink)).toEqual([0, 1]);
  });

  it("assigns stable depth bands from final ink", () => {
    const field = buildGlyphField(
      grid([
        { luminance: 0.9, edge: 0 },
        { luminance: 0.5, edge: 0 },
        { luminance: 0.1, edge: 0 },
      ]),
      "ABC",
    );

    expect(field.cells.map((cell) => cell.depthBand)).toEqual([0, 1, 2]);
  });

  it("rejects a grid whose dimensions do not match its samples", () => {
    expect(() =>
      buildGlyphField({ columns: 2, rows: 2, samples: [] }, "A"),
    ).toThrow("Grid dimensions do not match the sample count.");
  });
});
