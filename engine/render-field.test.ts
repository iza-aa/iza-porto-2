import { describe, expect, it } from "vitest";

import type { GlyphField } from "./glyph-field";
import { renderGlyphField, type CanvasTextContext } from "./render-field";

class RecordingContext implements CanvasTextContext {
  fillStyle: string | CanvasGradient | CanvasPattern = "";
  font = "";
  textAlign: CanvasTextAlign = "start";
  textBaseline: CanvasTextBaseline = "alphabetic";
  globalAlpha = 1;
  readonly commands: Array<Record<string, unknown>> = [];

  save(): void {
    this.commands.push({ type: "save" });
  }

  restore(): void {
    this.commands.push({ type: "restore" });
  }

  setTransform(a: number, b: number, c: number, d: number, e: number, f: number): void {
    this.commands.push({ type: "setTransform", values: [a, b, c, d, e, f] });
  }

  fillRect(x: number, y: number, width: number, height: number): void {
    this.commands.push({
      type: "fillRect",
      x,
      y,
      width,
      height,
      fillStyle: this.fillStyle,
    });
  }

  fillText(text: string, x: number, y: number): void {
    this.commands.push({
      type: "fillText",
      text,
      x,
      y,
      alpha: this.globalAlpha,
      font: this.font,
      textAlign: this.textAlign,
      textBaseline: this.textBaseline,
    });
  }
}

const field: GlyphField = {
  columns: 3,
  rows: 1,
  cells: [
    { glyph: "A", ink: 1, scale: 1, edge: 0, depthBand: 2, column: 0, row: 0 },
    { glyph: "B", ink: 0.5, scale: 0.8, edge: 0, depthBand: 1, column: 1, row: 0 },
    { glyph: " ", ink: 1, scale: 1, edge: 0, depthBand: 2, column: 2, row: 0 },
  ],
};

describe("renderGlyphField", () => {
  it("clears the output with paper before drawing glyphs", () => {
    const context = new RecordingContext();

    renderGlyphField(context, field, { width: 300, height: 100 });

    expect(context.commands[2]).toEqual({
      type: "fillRect",
      x: 0,
      y: 0,
      width: 300,
      height: 100,
      fillStyle: "#f2f1ed",
    });
  });

  it("draws one centered command for each visible glyph", () => {
    const context = new RecordingContext();

    renderGlyphField(context, field, { width: 300, height: 100 });

    const glyphCommands = context.commands.filter(({ type }) => type === "fillText");
    expect(glyphCommands).toHaveLength(2);
    expect(glyphCommands[0]).toMatchObject({
      text: "A",
      x: 50,
      y: 50,
      alpha: 1,
      textAlign: "center",
      textBaseline: "middle",
    });
    expect(glyphCommands[1]).toMatchObject({
      text: "B",
      x: 150,
      y: 50,
      alpha: 0.5,
    });
  });

  it("uses cell scale to vary glyph size", () => {
    const context = new RecordingContext();

    renderGlyphField(context, field, { width: 300, height: 100 });

    const glyphCommands = context.commands.filter(({ type }) => type === "fillText");
    expect(glyphCommands[0]?.font).toBe("82px IBM Plex Mono, monospace");
    expect(glyphCommands[1]?.font).toBe("65.6px IBM Plex Mono, monospace");
  });
});
