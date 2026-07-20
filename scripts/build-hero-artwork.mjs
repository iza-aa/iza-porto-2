import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

export const ARTWORK_SIZE = Object.freeze({ width: 2400, height: 1600 });
export const ARTWORK_PHRASE = "TYPEFIELD LIGHT BECOMES LANGUAGE ·";
export const ARTWORK_BASENAME = "typefield-architecture";

const PAPER = "#f2f1ed";
const INK = "#161616";
const SCRIPT_PATH = fileURLToPath(import.meta.url);
const WORKSPACE_ROOT = resolve(dirname(SCRIPT_PATH), "..");

export function escapeXml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function layerIdForDepthBand(band) {
  const ids = ["bg", "mid", "fg"];
  const id = ids[band];

  if (!id) {
    throw new Error(`Unsupported depth band: ${band}`);
  }

  return id;
}

export function toRgbaPixelBuffer(data, info) {
  const pixelCount = info.width * info.height;

  if (info.channels < 1 || info.channels > 4) {
    throw new Error(`Unsupported Sharp channel count: ${info.channels}`);
  }
  if (data.length !== pixelCount * info.channels) {
    throw new Error("Sharp pixel buffer length does not match its metadata.");
  }

  const rgba = new Uint8ClampedArray(pixelCount * 4);

  for (let pixel = 0; pixel < pixelCount; pixel += 1) {
    const source = pixel * info.channels;
    const target = pixel * 4;
    const first = data[source] ?? 0;
    const grayscale = info.channels < 3;
    rgba[target] = first;
    rgba[target + 1] = grayscale ? first : (data[source + 1] ?? 0);
    rgba[target + 2] = grayscale ? first : (data[source + 2] ?? 0);
    rgba[target + 3] =
      info.channels === 2 || info.channels === 4
        ? (data[source + info.channels - 1] ?? 255)
        : 255;
  }

  return { data: rgba, width: info.width, height: info.height };
}

function number(value) {
  return String(Math.round(value * 1000) / 1000);
}

export function renderFieldSvg(field, { band, fontData, opaque }) {
  const cellWidth = ARTWORK_SIZE.width / field.columns;
  const cellHeight = ARTWORK_SIZE.height / field.rows;
  const background = opaque
    ? `<rect width="${ARTWORK_SIZE.width}" height="${ARTWORK_SIZE.height}" fill="${PAPER}"/>`
    : "";
  const glyphs = field.cells
    .filter((cell) => band === undefined || cell.depthBand === band)
    .filter(
      (cell) => cell.ink > 0.01 && String(cell.glyph).trim().length > 0,
    )
    .map((cell) => {
      const x = (cell.column + 0.5) * cellWidth;
      const y = (cell.row + 0.5) * cellHeight;
      const size = cellHeight * 0.82 * cell.scale;
      return `<text x="${number(x)}" y="${number(y)}" font-size="${number(size)}" opacity="${number(cell.ink)}">${escapeXml(cell.glyph)}</text>`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${ARTWORK_SIZE.width}" height="${ARTWORK_SIZE.height}" viewBox="0 0 ${ARTWORK_SIZE.width} ${ARTWORK_SIZE.height}">
  <style>
    @font-face { font-family: "Azeret Mono"; src: url(data:font/woff2;base64,${fontData}) format("woff2"); font-weight: 500; }
    text { fill: ${INK}; font-family: "Azeret Mono", monospace; font-weight: 500; text-anchor: middle; dominant-baseline: central; }
  </style>
  ${background}${glyphs}
</svg>`;
}

function loadEngine(engineDir) {
  const require = createRequire(import.meta.url);
  const { sampleGrid } = require(resolve(engineDir, "sample-grid.js"));
  const { buildGlyphField } = require(resolve(engineDir, "glyph-field.js"));
  return { sampleGrid, buildGlyphField };
}

export async function writeArtworkSuite({
  sourcePath,
  outputDir,
  engineDir,
  fontPath,
}) {
  const { sampleGrid, buildGlyphField } = loadEngine(engineDir);
  const fontData = (await readFile(fontPath)).toString("base64");
  const master = sharp(sourcePath)
    .resize(ARTWORK_SIZE.width, ARTWORK_SIZE.height, {
      fit: "cover",
      position: "attention",
      kernel: sharp.kernel.lanczos3,
    })
    .flatten({ background: PAPER })
    .grayscale()
    .normalize({ lower: 1, upper: 99 });

  await master
    .clone()
    .webp({ quality: 94, smartSubsample: true })
    .toFile(resolve(outputDir, `${ARTWORK_BASENAME}-source.webp`));

  const { data, info } = await master
    .clone()
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const grid = sampleGrid(
    toRgbaPixelBuffer(data, info),
    {
      columns: 240,
      glyphAspectRatio: 0.55,
      tone: { brightness: 0, contrast: 1.12, gamma: 1.02 },
    },
  );
  const field = buildGlyphField(grid, ARTWORK_PHRASE, {
    edgeEmphasis: 0.38,
    threshold: 0.47,
    softness: 0.34,
    minimumScale: 0.72,
    maximumScale: 1,
  });

  const compositeSvg = renderFieldSvg(field, { fontData, opaque: true });
  await sharp(Buffer.from(compositeSvg))
    .webp({ quality: 92, smartSubsample: true })
    .toFile(resolve(outputDir, `${ARTWORK_BASENAME}-composite.webp`));

  for (const band of [0, 1, 2]) {
    const layerSvg = renderFieldSvg(field, {
      band,
      fontData,
      opaque: false,
    });
    await sharp(Buffer.from(layerSvg))
      .webp({ quality: 92, alphaQuality: 100, smartSubsample: true })
      .toFile(
        resolve(
          outputDir,
          `${ARTWORK_BASENAME}-${layerIdForDepthBand(band)}.webp`,
        ),
      );
  }
}

async function main() {
  await writeArtworkSuite({
    sourcePath: resolve(WORKSPACE_ROOT, "tmp/hero-artwork-candidate.png"),
    outputDir: resolve(WORKSPACE_ROOT, "public/artworks/hero"),
    engineDir: resolve(WORKSPACE_ROOT, "tmp/hero-engine"),
    fontPath: resolve(
      WORKSPACE_ROOT,
      "app/fonts/azeret-mono/AzeretMono-Medium.woff2",
    ),
  });
}

if (resolve(process.argv[1] ?? "") === SCRIPT_PATH) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
