import { applyTone, relativeLuminance } from "./luminance";
import type {
  GridSample,
  PixelBuffer,
  SampleGridOptions,
  SampleGridResult,
  ToneSettings,
} from "./types";

const DEFAULT_TONE: ToneSettings = {
  brightness: 0,
  contrast: 1,
  gamma: 1,
};

function assertPixelBuffer(buffer: PixelBuffer): void {
  if (
    !Number.isInteger(buffer.width) ||
    !Number.isInteger(buffer.height) ||
    buffer.width < 1 ||
    buffer.height < 1
  ) {
    throw new Error("Pixel buffer dimensions must be positive integers.");
  }

  if (buffer.data.length !== buffer.width * buffer.height * 4) {
    throw new Error("Pixel buffer length does not match its dimensions.");
  }
}

function calculateCellLuminance(
  buffer: PixelBuffer,
  xStart: number,
  xEnd: number,
  yStart: number,
  yEnd: number,
): number {
  let luminance = 0;
  let pixelCount = 0;

  for (let y = yStart; y < yEnd; y += 1) {
    for (let x = xStart; x < xEnd; x += 1) {
      const offset = (y * buffer.width + x) * 4;
      luminance += relativeLuminance(
        buffer.data[offset] ?? 0,
        buffer.data[offset + 1] ?? 0,
        buffer.data[offset + 2] ?? 0,
        buffer.data[offset + 3] ?? 255,
      );
      pixelCount += 1;
    }
  }

  return luminance / pixelCount;
}

function calculateEdge(
  luminances: readonly number[],
  column: number,
  row: number,
  columns: number,
  rows: number,
): number {
  const center = luminances[row * columns + column] ?? 0;
  const neighbors = [
    column > 0 ? luminances[row * columns + column - 1] : undefined,
    column < columns - 1 ? luminances[row * columns + column + 1] : undefined,
    row > 0 ? luminances[(row - 1) * columns + column] : undefined,
    row < rows - 1 ? luminances[(row + 1) * columns + column] : undefined,
  ];

  return neighbors.reduce<number>((maximum, neighbor) => {
    if (neighbor === undefined) {
      return maximum;
    }

    return Math.max(maximum, Math.abs(center - neighbor));
  }, 0);
}

export function sampleGrid(
  buffer: PixelBuffer,
  options: SampleGridOptions,
): SampleGridResult {
  assertPixelBuffer(buffer);

  if (
    !Number.isInteger(options.columns) ||
    options.columns < 1 ||
    options.columns > buffer.width
  ) {
    throw new Error("Columns must be between 1 and the image width.");
  }

  const glyphAspectRatio = options.glyphAspectRatio ?? 0.55;
  if (!Number.isFinite(glyphAspectRatio) || glyphAspectRatio <= 0) {
    throw new Error("Glyph aspect ratio must be greater than zero.");
  }

  const rows = Math.min(
    buffer.height,
    Math.max(
      1,
      Math.round(
        (buffer.height / buffer.width) * options.columns * glyphAspectRatio,
      ),
    ),
  );
  const tone: ToneSettings = { ...DEFAULT_TONE, ...options.tone };
  const luminances: number[] = [];

  for (let row = 0; row < rows; row += 1) {
    const yStart = Math.floor((row * buffer.height) / rows);
    const yEnd = Math.max(yStart + 1, Math.floor(((row + 1) * buffer.height) / rows));

    for (let column = 0; column < options.columns; column += 1) {
      const xStart = Math.floor((column * buffer.width) / options.columns);
      const xEnd = Math.max(
        xStart + 1,
        Math.floor(((column + 1) * buffer.width) / options.columns),
      );
      const average = calculateCellLuminance(buffer, xStart, xEnd, yStart, yEnd);
      luminances.push(applyTone(average, tone));
    }
  }

  const samples: GridSample[] = luminances.map((luminance, index) => {
    const column = index % options.columns;
    const row = Math.floor(index / options.columns);

    return {
      column,
      row,
      luminance,
      edge: calculateEdge(luminances, column, row, options.columns, rows),
    };
  });

  return {
    columns: options.columns,
    rows,
    samples,
  };
}
