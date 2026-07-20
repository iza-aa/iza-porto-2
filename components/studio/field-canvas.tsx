"use client";

import { useEffect, useRef } from "react";

import { buildGlyphField } from "@/engine/glyph-field";
import { renderGlyphField } from "@/engine/render-field";
import { sampleGrid } from "@/engine/sample-grid";

interface FieldCanvasProps {
  readonly bitmap: ImageBitmap | null;
  readonly phrase: string;
  readonly columns: number;
  readonly contrast: number;
  readonly invert: boolean;
  readonly onError: (message: string) => void;
}

function fittedDimensions(width: number, height: number, maximum: number) {
  const scale = maximum / Math.max(width, height);
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

export function FieldCanvas({
  bitmap,
  phrase,
  columns,
  contrast,
  invert,
  onError,
}: FieldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!bitmap || !canvasRef.current) {
      return;
    }

    try {
      const analysisSize = fittedDimensions(bitmap.width, bitmap.height, 720);
      const analysisCanvas = document.createElement("canvas");
      analysisCanvas.width = analysisSize.width;
      analysisCanvas.height = analysisSize.height;
      const analysisContext = analysisCanvas.getContext("2d", {
        willReadFrequently: true,
      });

      if (!analysisContext) {
        throw new Error("Canvas analysis is not available in this browser.");
      }

      analysisContext.drawImage(
        bitmap,
        0,
        0,
        analysisSize.width,
        analysisSize.height,
      );
      const imageData = analysisContext.getImageData(
        0,
        0,
        analysisSize.width,
        analysisSize.height,
      );
      const grid = sampleGrid(
        {
          data: imageData.data,
          width: imageData.width,
          height: imageData.height,
        },
        {
          columns: Math.min(columns, imageData.width),
          glyphAspectRatio: 0.55,
          tone: { contrast },
        },
      );
      const field = buildGlyphField(grid, phrase, {
        edgeEmphasis: 0.45,
        invert,
      });
      const outputSize = fittedDimensions(bitmap.width, bitmap.height, 1200);
      const outputCanvas = canvasRef.current;
      outputCanvas.width = outputSize.width;
      outputCanvas.height = outputSize.height;
      const outputContext = outputCanvas.getContext("2d");

      if (!outputContext) {
        throw new Error("Canvas rendering is not available in this browser.");
      }

      renderGlyphField(outputContext, field, outputSize);
    } catch (error) {
      onError(
        error instanceof Error
          ? error.message
          : "The typographic preview could not be generated.",
      );
    }
  }, [bitmap, columns, contrast, invert, onError, phrase]);

  return (
    <canvas
      ref={canvasRef}
      data-gsap="studio-preview-canvas"
      className={bitmap ? "field-canvas is-ready" : "field-canvas"}
      role="img"
      aria-label={
        bitmap
          ? "Typographic preview generated from your image."
          : "Typographic preview. Choose an image to begin."
      }
    />
  );
}
