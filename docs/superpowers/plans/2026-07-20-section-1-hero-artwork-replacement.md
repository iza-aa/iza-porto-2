# Section 1 Hero Artwork Replacement Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the weak synthetic portrait in Homepage Section 1 with an art-directed brutalist photograph converted into a reproducible TYPEFIELD composite and three aligned depth layers.

**Architecture:** The built-in image-generation tool produces one clean photographic source with no baked text. A project-local Node builder reuses temporary JavaScript compilations of the existing `sampleGrid` and `buildGlyphField` engine modules, renders the resulting glyph field into an opaque composite plus three transparent tonal-depth layers, and writes the registered `2400x1600` WebP suite. The existing `HeroArtwork` component remains structurally unchanged and consumes updated manifest crop values.

**Tech Stack:** Next.js 16, React 19, TypeScript 6, existing TYPEFIELD engine, Node.js 22, Sharp 0.34.5 already installed through the Next.js toolchain, Vitest, built-in image generation

## Global Constraints

- Work on `feat/home-section-1` only.
- Claude owns `components/studio/**` and its completed GSAP integration. Do not alter those files.
- Do not edit or stage `.claude/**` or `next-env.d.ts`.
- Do not modify `app/globals.css`, `app/layout.tsx`, `package.json`, `package-lock.json`, `engine/**`, or Homepage Section 2.
- Do not add dependencies. The builder may consume the installed `sharp` package but must not make it a new direct dependency.
- Generate a clean photographic source only. Text, ASCII marks, glyphs, logos, and watermarks must not be baked into the source.
- Keep the source, composite, and every layer exactly `2400x1600`.
- Keep `typefield-architecture-bg.webp`, `typefield-architecture-mid.webp`, and `typefield-architecture-fg.webp` transparent and pixel-aligned.
- Keep the source and composite opaque.
- Use the approved paper `#f2f1ed` and ink `#161616`; do not bake signal red into the image.
- The photograph must pass the seven selection gates in the approved design spec before conversion.
- Stage exact files for every commit. Never use `git add .` or `git add -A`.
- Verify `390x844`, `768x1024`, `1440x900`, and `1920x1080`, including reduced motion.

---

## File Map

- `scripts/build-hero-artwork.mjs`: deterministic asset builder and CLI entry point.
- `scripts/build-hero-artwork.test.mjs`: unit tests for escaping, depth-band routing, and SVG output.
- `public/artworks/hero/typefield-architecture-source.webp`: accepted clean photographic master.
- `public/artworks/hero/typefield-architecture-composite.webp`: opaque reduced-motion and fallback composition.
- `public/artworks/hero/typefield-architecture-bg.webp`: transparent light/distant glyph band.
- `public/artworks/hero/typefield-architecture-mid.webp`: transparent middle-density glyph band.
- `public/artworks/hero/typefield-architecture-fg.webp`: transparent dark/nearest glyph band.
- `lib/hero-artwork.ts`: public artwork manifest and responsive focal positions.
- `lib/hero-artwork.test.ts`: manifest contract.
- `components/home/sections/distance-hero/distance-hero.module.css`: crop or scrim correction only if browser evidence requires it.

---

### Task 1: Add the reproducible artwork builder

**Files:**
- Create: `scripts/build-hero-artwork.mjs`
- Create: `scripts/build-hero-artwork.test.mjs`

**Interfaces:**
- Consumes: temporary CommonJS output from `engine/sample-grid.ts` and `engine/glyph-field.ts` at `tmp/hero-engine`.
- Consumes: a raster candidate at `tmp/hero-artwork-candidate.png`.
- Produces: `writeArtworkSuite({ sourcePath, outputDir, engineDir, fontPath })`.
- Produces: five exact-size WebP assets in `public/artworks/hero`.

- [ ] **Step 1: Write the failing builder unit tests**

Create `scripts/build-hero-artwork.test.mjs`:

```js
import { describe, expect, it } from "vitest";

import {
  ARTWORK_SIZE,
  escapeXml,
  layerIdForDepthBand,
  renderFieldSvg,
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
  it("keeps the registered master dimensions", () => {
    expect(ARTWORK_SIZE).toEqual({ width: 2400, height: 1600 });
  });

  it("escapes XML glyph content", () => {
    expect(escapeXml('<&>\"')).toBe("&lt;&amp;&gt;&quot;");
  });

  it("maps engine depth bands to registered layer ids", () => {
    expect([0, 1, 2].map(layerIdForDepthBand)).toEqual(["bg", "mid", "fg"]);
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

    expect(svg).toContain('<rect width="2400" height="1600" fill="#f2f1ed"/>');
    expect(svg).toContain("&lt;</text>");
    expect(svg).toContain("&amp;</text>");
  });
});
```

- [ ] **Step 2: Run the focused test and confirm RED**

Run:

```powershell
npm run test:run -- scripts/build-hero-artwork.test.mjs
```

Expected: FAIL because `scripts/build-hero-artwork.mjs` does not exist.

- [ ] **Step 3: Implement the complete builder**

Create `scripts/build-hero-artwork.mjs`:

```js
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

export const ARTWORK_SIZE = Object.freeze({ width: 2400, height: 1600 });

const PAPER = "#f2f1ed";
const INK = "#161616";
const PHRASE = "TYPEFIELD LIGHT BECOMES LANGUAGE";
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
    .filter((cell) => cell.ink > 0.01 && String(cell.glyph).trim().length > 0)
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

export async function writeArtworkSuite({ sourcePath, outputDir, engineDir, fontPath }) {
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
    .toFile(resolve(outputDir, "typefield-architecture-source.webp"));

  const { data, info } = await master
    .clone()
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const grid = sampleGrid(
    {
      data: new Uint8ClampedArray(data.buffer, data.byteOffset, data.byteLength),
      width: info.width,
      height: info.height,
    },
    {
      columns: 240,
      glyphAspectRatio: 0.55,
      tone: { brightness: 0, contrast: 1.12, gamma: 1.02 },
    },
  );
  const field = buildGlyphField(grid, PHRASE, {
    edgeEmphasis: 0.38,
    threshold: 0.47,
    softness: 0.34,
    minimumScale: 0.72,
    maximumScale: 1,
  });

  const compositeSvg = renderFieldSvg(field, { fontData, opaque: true });
  await sharp(Buffer.from(compositeSvg))
    .webp({ quality: 92, smartSubsample: true })
    .toFile(resolve(outputDir, "typefield-architecture-composite.webp"));

  for (const band of [0, 1, 2]) {
    const layerSvg = renderFieldSvg(field, { band, fontData, opaque: false });
    await sharp(Buffer.from(layerSvg))
      .webp({ quality: 92, alphaQuality: 100, smartSubsample: true })
      .toFile(resolve(outputDir, `typefield-architecture-${layerIdForDepthBand(band)}.webp`));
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
```

- [ ] **Step 4: Run the focused test and confirm GREEN**

Run:

```powershell
npm run test:run -- scripts/build-hero-artwork.test.mjs
```

Expected: 1 file passed, 5 tests passed.

- [ ] **Step 5: Run static verification**

Run:

```powershell
npm run lint
npm run typecheck
git diff --check -- scripts/build-hero-artwork.mjs scripts/build-hero-artwork.test.mjs
```

Expected: all commands exit `0` with no lint, type, or whitespace errors.

- [ ] **Step 6: Commit the builder only**

```powershell
git add -- scripts/build-hero-artwork.mjs scripts/build-hero-artwork.test.mjs
git commit -m "feat: add reproducible hero artwork builder"
```

---

### Task 2: Generate, select, and convert the new photograph

**Files:**
- Create temporarily: `tmp/hero-artwork-candidate.png`
- Create temporarily: `tmp/hero-engine/**`
- Create: `public/artworks/hero/typefield-architecture-source.webp`
- Create: `public/artworks/hero/typefield-architecture-composite.webp`
- Create: `public/artworks/hero/typefield-architecture-bg.webp`
- Create: `public/artworks/hero/typefield-architecture-mid.webp`
- Create: `public/artworks/hero/typefield-architecture-fg.webp`

**Interfaces:**
- Consumes: the approved generation contract in `docs/superpowers/specs/2026-07-20-section-1-hero-artwork-replacement-design.md`.
- Consumes: `writeArtworkSuite` through the builder CLI.
- Produces: one accepted photographic source and four registered TYPEFIELD render assets.

- [ ] **Step 1: Generate the photographic source with the built-in image tool**

Use exactly this production prompt:

```text
Use case: photorealistic-natural
Asset type: full-bleed landing-page hero source photograph
Primary request: Create an art-directed black-and-white architectural photograph of one solitary adult in a long dark coat crossing a monumental brutalist concrete stair or elevated passage.
Scene/backdrop: vast raw concrete planes, high oblique viewpoint, restrained atmospheric mist, no visible city clutter.
Composition/framing: landscape 3:2; figure near 68% x and 46% y; long shadow as a separate readable shape; quiet low-detail negative space across the left 38%; strong diagonal architecture from lower right toward upper middle; preserve the subject inside a central-right mobile-safe crop.
Style/medium: photorealistic editorial architecture photography, analog silver-gelatin print, independent art-film still, subtle real film grain.
Lighting/mood: hard directional morning light, deep carbon blacks, off-white highlights, contemplative and precise rather than dystopian.
Constraints: physically plausible architecture, anatomy, foot contact and shadow; no text, glyphs, ASCII art, logo, watermark or signage; face is not the focal point.
Avoid: stock-photo staging, centered fashion portrait, uncanny face or hands, cyberpunk, sci-fi structures, glossy CGI, excessive fog, fake film borders, HDR, sepia, color accents and decorative objects.
```

The built-in tool returns the candidate location. Copy the selected output to the fixed workspace path `D:\iza-porto-2\tmp\hero-artwork-candidate.png` without overwriting any tracked asset yet.

- [ ] **Step 2: Inspect the source and apply the seven-gate selection check**

Use the image viewer at original detail. Reject the candidate if any of these fail:

1. silhouette and architecture read at thumbnail size;
2. left copy zone is calm but not artificially blank;
3. anatomy, ground contact, perspective, and shadow are plausible;
4. at least three tonal depth regions are separable;
5. desktop and central-right mobile crops preserve the action;
6. no stock-photo or common AI-prompt appearance;
7. photograph is compelling without type or motion.

If one gate fails, regenerate with one targeted correction naming the failed gate. Stop after three rejected candidates and re-evaluate the art direction instead of stacking prompt changes.

- [ ] **Step 3: Compile only the existing engine modules into the safe temporary directory**

Run:

```powershell
npx tsc --ignoreConfig engine/types.ts engine/luminance.ts engine/sample-grid.ts engine/glyph-field.ts --outDir tmp/hero-engine --module node16 --moduleResolution node16 --target ES2022 --skipLibCheck --esModuleInterop
```

Expected: exit `0`, producing `tmp/hero-engine/sample-grid.js` and `tmp/hero-engine/glyph-field.js` without changing `engine/**`.

- [ ] **Step 4: Build the complete artwork suite**

Run:

```powershell
node scripts/build-hero-artwork.mjs
```

Expected: exit `0` and five updated files beneath `public/artworks/hero`.

- [ ] **Step 5: Verify dimensions, alpha contracts, and file size**

Run:

```powershell
@'
const sharp = require('sharp');
const path = require('path');
const files = ['source', 'composite', 'bg', 'mid', 'fg'];
(async () => {
  for (const id of files) {
    const file = path.resolve('public/artworks/hero', `typefield-${id}.webp`);
    const meta = await sharp(file).metadata();
    const expectedAlpha = !['source', 'composite'].includes(id);
    if (meta.width !== 2400 || meta.height !== 1600 || Boolean(meta.hasAlpha) !== expectedAlpha) {
      throw new Error(`${id}: ${JSON.stringify(meta)}`);
    }
    console.log(id, meta.width, meta.height, meta.hasAlpha);
  }
})().catch((error) => { console.error(error); process.exit(1); });
'@ | node
```

Expected: all five report `2400 1600`; only `bg`, `mid`, and `fg` report `true` for alpha.

- [ ] **Step 6: Inspect the source, composite, and each layer visually**

Open every final image at original detail. Confirm the source is clean, the composite reads at both near and far scale, individual glyphs remain legible, and no layer contains a black matte, halo, seam, or misalignment.

- [ ] **Step 7: Remove only the verified temporary engine compilation**

Run:

```powershell
$temporary = (Resolve-Path -LiteralPath 'D:\iza-porto-2\tmp\hero-engine').Path
if ($temporary -ne 'D:\iza-porto-2\tmp\hero-engine') { throw "Unexpected temporary path: $temporary" }
Remove-Item -LiteralPath $temporary -Recurse -Force
```

Expected: only `D:\iza-porto-2\tmp\hero-engine` is removed. Keep the accepted candidate until browser QA is complete.

---

### Task 3: Register the new source and responsive focal positions

**Files:**
- Modify: `lib/hero-artwork.test.ts`
- Modify: `lib/hero-artwork.ts`
- Create: `public/artworks/hero/typefield-architecture-source.webp`
- Create: `public/artworks/hero/typefield-architecture-composite.webp`
- Create: `public/artworks/hero/typefield-architecture-bg.webp`
- Create: `public/artworks/hero/typefield-architecture-mid.webp`
- Create: `public/artworks/hero/typefield-architecture-fg.webp`

**Interfaces:**
- Produces: `HERO_ARTWORK.source` for provenance and future comparison sections.
- Preserves: the existing composite, layer, hook, and `sourceSize` contracts consumed by `HeroArtwork`.

- [ ] **Step 1: Update the manifest test first**

In `lib/hero-artwork.test.ts`, add the source assertion and replace the focal-position assertion:

```ts
expect(HERO_ARTWORK.source).toBe("/artworks/hero/typefield-architecture-source.webp");
expect(HERO_ARTWORK.sourceSize).toEqual({ width: 2400, height: 1600 });
expect(HERO_ARTWORK.focalPosition).toEqual({
  desktop: "68% 46%",
  mobile: "70% 46%",
});
```

- [ ] **Step 2: Run the focused test and confirm RED**

Run:

```powershell
npm run test:run -- lib/hero-artwork.test.ts
```

Expected: FAIL because `source` and the new focal positions are not registered.

- [ ] **Step 3: Implement the minimal manifest change**

Update the beginning and focal section of `lib/hero-artwork.ts`:

```ts
export const HERO_ARTWORK = {
  source: "/artworks/hero/typefield-architecture-source.webp",
  composite: "/artworks/hero/typefield-architecture-composite.webp",
  layers: [
    {
      id: "bg",
      src: "/artworks/hero/typefield-architecture-bg.webp",
      hook: "home-s1-layer-bg",
    },
    {
      id: "mid",
      src: "/artworks/hero/typefield-architecture-mid.webp",
      hook: "home-s1-layer-mid",
    },
    {
      id: "fg",
      src: "/artworks/hero/typefield-architecture-fg.webp",
      hook: "home-s1-layer-fg",
    },
  ],
  sourceSize: { width: 2400, height: 1600 },
  focalPosition: {
    desktop: "68% 46%",
    mobile: "70% 46%",
  },
} as const;
```

- [ ] **Step 4: Run the focused manifest and component tests**

Run:

```powershell
npm run test:run -- lib/hero-artwork.test.ts components/home/sections/distance-hero/hero-artwork.test.tsx
```

Expected: 2 files passed and all contained tests passed.

- [ ] **Step 5: Commit the accepted suite and manifest exactly**

Run:

```powershell
git add -- lib/hero-artwork.ts lib/hero-artwork.test.ts public/artworks/hero/typefield-architecture-source.webp public/artworks/hero/typefield-architecture-composite.webp public/artworks/hero/typefield-architecture-bg.webp public/artworks/hero/typefield-architecture-mid.webp public/artworks/hero/typefield-architecture-fg.webp
git diff --cached --name-status
git commit -m "feat: replace hero with editorial typefield artwork"
```

Expected staged paths: only the two manifest files and five hero artwork files.

---

### Task 4: Browser QA and final verification loop

**Files:**
- Modify only if proven necessary: `lib/hero-artwork.ts`
- Modify only if proven necessary: `lib/hero-artwork.test.ts`
- Modify only if proven necessary: `components/home/sections/distance-hero/distance-hero.module.css`

**Interfaces:**
- Consumes: the final artwork suite and current static hero.
- Produces: evidence that the hero is complete across approved viewports and motion preferences.

- [ ] **Step 1: Run the full automated verification suite**

Run each command separately and retain its exit code:

```powershell
npm run test:run
npm run lint
npm run typecheck
npm run build
```

Expected: 18 or more test files pass, all tests pass, and lint, typecheck, and production build exit `0`.

- [ ] **Step 2: Start the development server without opening a visible terminal**

Run the server on port `3100` with the workspace as its working directory. Confirm `http://localhost:3100` responds before browser inspection.

- [ ] **Step 3: Inspect all approved viewport sizes**

Capture and inspect screenshots at:

- `390x844`
- `768x1024`
- `1440x900`
- `1920x1080`

At every size verify: no horizontal overflow, headline contrast is clear, the figure is not covered by copy, foot contact remains visible, the architectural diagonal reads, CTA controls remain usable, and the image does not resemble a stock or AI portrait.

- [ ] **Step 4: Inspect reduced motion**

Emulate `prefers-reduced-motion: reduce` and confirm the composite alone remains complete, aligned, and readable with no missing regions.

- [ ] **Step 5: Apply at most one evidence-backed crop or scrim correction per loop**

If a viewport fails, change only the responsible focal percentage in `lib/hero-artwork.ts` or the mobile scrim stop/opacity in `distance-hero.module.css`. Update the exact test expectation, rerun the focused tests, and recapture the failing viewport before considering another change.

- [ ] **Step 6: Verify parallel-work safety**

Run:

```powershell
git status --short
git diff --check
git diff --name-only HEAD
```

Expected: `.claude/` and the pre-existing generated `next-env.d.ts` may remain visible but are unstaged; no Claude-owned studio file, dependency file, global stylesheet, engine file, or Section 2 file has changed during this task.

- [ ] **Step 7: Commit a QA correction only if Step 5 changed tracked files**

Stage only the exact changed crop/test/CSS files and commit:

```powershell
git commit -m "fix: refine responsive hero artwork crop"
```

Do not create an empty commit when no correction was needed.

- [ ] **Step 8: Remove the accepted temporary candidate after final outputs pass**

Run:

```powershell
$candidate = (Resolve-Path -LiteralPath 'D:\iza-porto-2\tmp\hero-artwork-candidate.png').Path
if ($candidate -ne 'D:\iza-porto-2\tmp\hero-artwork-candidate.png') { throw "Unexpected candidate path: $candidate" }
Remove-Item -LiteralPath $candidate -Force
```

Expected: the temporary candidate alone is removed. The tracked source WebP and all four artwork outputs remain.
