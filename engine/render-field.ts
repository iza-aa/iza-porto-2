import type { GlyphField } from "./glyph-field";

export interface CanvasTextContext {
  fillStyle: string | CanvasGradient | CanvasPattern;
  font: string;
  textAlign: CanvasTextAlign;
  textBaseline: CanvasTextBaseline;
  globalAlpha: number;
  save(): void;
  restore(): void;
  setTransform(a: number, b: number, c: number, d: number, e: number, f: number): void;
  fillRect(x: number, y: number, width: number, height: number): void;
  fillText(text: string, x: number, y: number): void;
}

export interface RenderFieldOptions {
  readonly width: number;
  readonly height: number;
  readonly background?: string;
  readonly foreground?: string;
  readonly fontFamily?: string;
  readonly fontSizeRatio?: number;
}

function formatPixelSize(value: number): string {
  return String(Math.round(value * 1000) / 1000);
}

export function renderGlyphField(
  context: CanvasTextContext,
  field: GlyphField,
  options: RenderFieldOptions,
): void {
  if (options.width <= 0 || options.height <= 0) {
    throw new Error("Render dimensions must be greater than zero.");
  }
  if (field.columns < 1 || field.rows < 1) {
    throw new Error("Glyph field dimensions must be greater than zero.");
  }

  const background = options.background ?? "#f2f1ed";
  const foreground = options.foreground ?? "#161616";
  const fontFamily = options.fontFamily ?? "IBM Plex Mono, monospace";
  const fontSizeRatio = options.fontSizeRatio ?? 0.82;
  const cellWidth = options.width / field.columns;
  const cellHeight = options.height / field.rows;

  context.save();
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.globalAlpha = 1;
  context.fillStyle = background;
  context.fillRect(0, 0, options.width, options.height);
  context.fillStyle = foreground;
  context.textAlign = "center";
  context.textBaseline = "middle";

  for (const cell of field.cells) {
    if (cell.ink <= 0.01 || cell.glyph.trim().length === 0) {
      continue;
    }

    const fontSize = cellHeight * fontSizeRatio * cell.scale;
    context.globalAlpha = cell.ink;
    context.font = `${formatPixelSize(fontSize)}px ${fontFamily}`;
    context.fillText(
      cell.glyph,
      (cell.column + 0.5) * cellWidth,
      (cell.row + 0.5) * cellHeight,
    );
  }

  context.globalAlpha = 1;
  context.restore();
}
