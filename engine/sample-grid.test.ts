import { describe, expect, it } from "vitest";

import { sampleGrid } from "./sample-grid";
import type { PixelBuffer } from "./types";

function grayscaleBuffer(width: number, height: number, values: number[]): PixelBuffer {
  const data = new Uint8ClampedArray(width * height * 4);

  values.forEach((value, index) => {
    const offset = index * 4;
    data[offset] = value;
    data[offset + 1] = value;
    data[offset + 2] = value;
    data[offset + 3] = 255;
  });

  return { data, width, height };
}

describe("sampleGrid", () => {
  it("preserves left-to-right sample order", () => {
    const result = sampleGrid(grayscaleBuffer(2, 1, [0, 255]), {
      columns: 2,
      glyphAspectRatio: 1,
    });

    expect(result).toMatchObject({ columns: 2, rows: 1 });
    expect(result.samples.map((sample) => sample.luminance)).toEqual([0, 1]);
    expect(result.samples.map(({ column, row }) => [column, row])).toEqual([
      [0, 0],
      [1, 0],
    ]);
  });

  it("averages all pixels contained by a grid cell", () => {
    const result = sampleGrid(grayscaleBuffer(4, 1, [0, 255, 255, 255]), {
      columns: 2,
      glyphAspectRatio: 1,
    });

    expect(result.samples[0]?.luminance).toBeCloseTo(0.5);
    expect(result.samples[1]?.luminance).toBe(1);
  });

  it("derives row count from image and glyph aspect ratios", () => {
    const result = sampleGrid(
      grayscaleBuffer(4, 8, Array.from({ length: 32 }, () => 128)),
      { columns: 4, glyphAspectRatio: 0.5 },
    );

    expect(result.rows).toBe(4);
    expect(result.samples).toHaveLength(16);
  });

  it("calculates normalized edge distance between neighboring cells", () => {
    const result = sampleGrid(grayscaleBuffer(3, 1, [0, 128, 255]), {
      columns: 3,
      glyphAspectRatio: 1,
    });

    expect(result.samples[0]?.edge).toBeCloseTo(0.21586, 4);
    expect(result.samples[1]?.edge).toBeCloseTo(0.78414, 4);
    expect(result.samples[2]?.edge).toBeCloseTo(0.78414, 4);
  });

  it("applies tone settings before returning samples", () => {
    const result = sampleGrid(grayscaleBuffer(1, 1, [128]), {
      columns: 1,
      tone: { brightness: 0.1 },
    });

    expect(result.samples[0]?.luminance).toBeCloseTo(0.31586, 4);
  });

  it("rejects buffers and sampling options that cannot form cells", () => {
    expect(() =>
      sampleGrid({ data: new Uint8ClampedArray(3), width: 1, height: 1 }, { columns: 1 }),
    ).toThrow("Pixel buffer length does not match its dimensions.");
    expect(() =>
      sampleGrid(grayscaleBuffer(2, 1, [0, 255]), { columns: 3 }),
    ).toThrow("Columns must be between 1 and the image width.");
    expect(() =>
      sampleGrid(grayscaleBuffer(2, 1, [0, 255]), {
        columns: 1,
        glyphAspectRatio: 0,
      }),
    ).toThrow("Glyph aspect ratio must be greater than zero.");
  });
});
