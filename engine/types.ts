export interface PixelBuffer {
  readonly data: Uint8ClampedArray;
  readonly width: number;
  readonly height: number;
}

export interface ToneSettings {
  readonly brightness: number;
  readonly contrast: number;
  readonly gamma: number;
}

export interface GridSample {
  readonly column: number;
  readonly row: number;
  readonly luminance: number;
  readonly edge: number;
}

export interface SampleGridOptions {
  readonly columns: number;
  readonly glyphAspectRatio?: number;
  readonly tone?: Partial<ToneSettings>;
}

export interface SampleGridResult {
  readonly columns: number;
  readonly rows: number;
  readonly samples: readonly GridSample[];
}
