import { describe, expect, it } from "vitest";

import {
  ARTWORK_BASENAME,
  ARTWORK_SIZE,
  ARTWORK_PHRASE,
  escapeXml,
  layerIdForDepthBand,
  renderFieldSvg,
  toRgbaPixelBuffer,
} from "./build-hero-artwork.mjs";

const FIELD = {
  columns: 3,
  rows: 1,
  cells: [
    { glyph: "<", ink: 0.2, scale: 0.8, depthBand: 0, column: 0, row: 0 },
    { glyph: "B", ink: 0.5, scale: 0.9, depthBand: 1, column: 1, row: 0 },
    { glyph: "&", ink: 0.9, scale: 1, depthBand: 2, column: 2, row: 0 },
  ],
};

describe("hero artwork builder", () => {
  it("uses an immutable artwork family name", () => {
    expect(ARTWORK_BASENAME).toBe("typefield-architecture");
  });

  it("keeps the registered master dimensions", () => {
    expect(ARTWORK_SIZE).toEqual({ width: 2400, height: 1600 });
  });

  it("separates phrase repetitions with an intentional glyph", () => {
    expect(ARTWORK_PHRASE).toBe("TYPEFIELD LIGHT BECOMES LANGUAGE ·");
  });

  it("escapes XML glyph content", () => {
    expect(escapeXml('<&>"')).toBe("&lt;&amp;&gt;&quot;");
  });

  it("maps engine depth bands to registered layer ids", () => {
    expect([0, 1, 2].map(layerIdForDepthBand)).toEqual(["bg", "mid", "fg"]);
  });

  it("expands a grayscale Sharp buffer to the RGBA engine contract", () => {
    const pixelBuffer = toRgbaPixelBuffer(Buffer.from([32, 224]), {
      width: 2,
      height: 1,
      channels: 1,
    });

    expect(Array.from(pixelBuffer.data)).toEqual([
      32, 32, 32, 255, 224, 224, 224, 255,
    ]);
    expect(pixelBuffer).toMatchObject({ width: 2, height: 1 });
  });

  it("renders only the requested transparent depth band", () => {
    const svg = renderFieldSvg(FIELD, {
      band: 1,
      fontData: "AA==",
      opaque: false,
    });

    expect(svg).toContain(">B</text>");
    expect(svg).not.toContain("&lt;</text>");
    expect(svg).not.toContain("&amp;</text>");
    expect(svg).not.toContain("<rect");
  });

  it("renders an opaque paper rectangle for the composite", () => {
    const svg = renderFieldSvg(FIELD, {
      fontData: "AA==",
      opaque: true,
    });

    expect(svg).toContain(
      '<rect width="2400" height="1600" fill="#f2f1ed"/>',
    );
    expect(svg).toContain("&lt;</text>");
    expect(svg).toContain("&amp;</text>");
  });
});
