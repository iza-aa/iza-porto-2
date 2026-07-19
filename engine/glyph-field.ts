import type { SampleGridResult } from "./types";

export interface FieldSettings {
  readonly edgeEmphasis: number;
  readonly invert: boolean;
  readonly threshold: number;
  readonly softness: number;
  readonly minimumScale: number;
  readonly maximumScale: number;
}

export interface GlyphCell {
  readonly glyph: string;
  readonly ink: number;
  readonly scale: number;
  readonly edge: number;
  readonly depthBand: 0 | 1 | 2;
  readonly column: number;
  readonly row: number;
}

export interface GlyphField {
  readonly columns: number;
  readonly rows: number;
  readonly cells: readonly GlyphCell[];
}

const DEFAULT_SETTINGS: FieldSettings = {
  edgeEmphasis: 0.35,
  invert: false,
  threshold: 0.5,
  softness: 0.5,
  minimumScale: 0.76,
  maximumScale: 1,
};

function clamp(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function splitGraphemes(value: string): string[] {
  if (typeof Intl.Segmenter === "function") {
    const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    return Array.from(segmenter.segment(value), ({ segment }) => segment);
  }

  return Array.from(value);
}

export function normalizeText(source: string): string[] {
  const normalized = source.trim().replace(/\s+/gu, " ") || "TYPEFIELD";
  return splitGraphemes(normalized);
}

function mapDarknessToInk(darkness: number, threshold: number, softness: number): number {
  if (softness === 0) {
    return darkness >= threshold ? 1 : 0;
  }

  const lower = threshold - softness;
  const upper = threshold + softness;
  return clamp((darkness - lower) / (upper - lower));
}

function depthBand(ink: number): 0 | 1 | 2 {
  if (ink < 0.34) {
    return 0;
  }

  return ink < 0.67 ? 1 : 2;
}

function validateSettings(settings: FieldSettings): void {
  if (settings.threshold < 0 || settings.threshold > 1) {
    throw new Error("Threshold must be between zero and one.");
  }
  if (settings.softness < 0 || settings.softness > 1) {
    throw new Error("Softness must be between zero and one.");
  }
  if (settings.edgeEmphasis < 0) {
    throw new Error("Edge emphasis cannot be negative.");
  }
  if (settings.minimumScale <= 0 || settings.maximumScale < settings.minimumScale) {
    throw new Error("Glyph scale range is invalid.");
  }
}

export function buildGlyphField(
  grid: SampleGridResult,
  sourceText: string,
  partialSettings: Partial<FieldSettings> = {},
): GlyphField {
  if (grid.columns * grid.rows !== grid.samples.length) {
    throw new Error("Grid dimensions do not match the sample count.");
  }

  const settings = { ...DEFAULT_SETTINGS, ...partialSettings };
  validateSettings(settings);
  const graphemes = normalizeText(sourceText);
  const cells = grid.samples.map<GlyphCell>((sample, index) => {
    const darkness = settings.invert ? sample.luminance : 1 - sample.luminance;
    const tonalInk = mapDarknessToInk(
      darkness,
      settings.threshold,
      settings.softness,
    );
    const ink = clamp(tonalInk + sample.edge * settings.edgeEmphasis);
    const scale =
      settings.minimumScale +
      (settings.maximumScale - settings.minimumScale) * ink;

    return {
      glyph: graphemes[index % graphemes.length] ?? " ",
      ink,
      scale,
      edge: sample.edge,
      depthBand: depthBand(ink),
      column: sample.column,
      row: sample.row,
    };
  });

  return {
    columns: grid.columns,
    rows: grid.rows,
    cells,
  };
}
