# TYPEFIELD Engine Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a tested image-to-typography engine foundation and expose it in a minimal local-first `/create` studio.

**Architecture:** The image analysis remains framework-independent TypeScript. Browser adapters decode uploads into a small analysis canvas, then pass a plain pixel buffer to pure engine functions. React owns the upload and control lifecycle, while Canvas 2D owns the preview rendering.

**Tech Stack:** Next.js App Router, React, TypeScript, Tailwind CSS v4, Vitest, Testing Library, Canvas 2D

## Global Constraints

- Work on branch `feat/engine-foundation`, never main.
- Follow TDD for every production function: failing test, verify failure, minimal implementation, verify pass.
- Keep image processing local to the browser.
- Use Canvas 2D, not a DOM glyph grid.
- Theme is paper-light with one signal-red accent.
- No pure black, pure white, AI-purple, decorative gradients, fake dashboards, or repeated feature cards.
- Use no em-dash or en-dash characters in visible copy.
- Every input has a visible label and inline error state.
- Generator controls collapse to one column below 768px.
- Do not add GSAP or Motion until a section has a motion requirement. The engine foundation has none.

---

### Task 1: Project shell and design-token contract

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.ts`
- Create: `postcss.config.mjs`
- Create: `eslint.config.mjs`
- Create: `vitest.config.ts`
- Create: `vitest.setup.ts`
- Create: `next-env.d.ts`
- Create: `.gitignore`
- Create: `lib/design-tokens.test.ts`
- Create: `lib/design-tokens.ts`
- Create: `app/globals.css`
- Create: `app/layout.tsx`
- Create: `app/page.test.tsx`
- Create: `app/page.tsx`

**Interfaces:**
- Produces: `COLOR_TOKENS`, `contrastRatio(foreground, background)`, and the root application shell.
- Consumes: token values approved in `PROJECT_BLUEPRINT.md`.

- [x] **Step 1: Create project and test configuration**

Use current package releases that satisfy Node 22 and Next.js requirements. Add scripts for `dev`, `build`, `start`, `lint`, `typecheck`, `test`, and `test:run`.

- [x] **Step 2: Install dependencies**

Run:

```powershell
npm install
```

Expected: lockfile created and installation exits with code 0.

- [x] **Step 3: Write failing token tests**

```ts
import { describe, expect, it } from "vitest";
import { COLOR_TOKENS, contrastRatio } from "./design-tokens";

describe("TYPEFIELD color tokens", () => {
  it("keeps primary copy above WCAG AA on paper", () => {
    expect(contrastRatio(COLOR_TOKENS.ink, COLOR_TOKENS.paper)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(COLOR_TOKENS.inkSoft, COLOR_TOKENS.paper)).toBeGreaterThanOrEqual(4.5);
  });

  it("keeps paper copy above WCAG AA on signal red", () => {
    expect(contrastRatio(COLOR_TOKENS.paperRaised, COLOR_TOKENS.signal)).toBeGreaterThanOrEqual(4.5);
  });
});
```

- [x] **Step 4: Verify RED**

Run:

```powershell
npm run test:run -- lib/design-tokens.test.ts
```

Expected: FAIL because `lib/design-tokens.ts` does not exist.

- [x] **Step 5: Implement token utilities**

Define the approved palette as immutable hex strings, parse three- and six-digit hex colors, convert sRGB channels to linear light, and calculate WCAG contrast as `(lighter + 0.05) / (darker + 0.05)`. Darken `signal` only if required for paper-colored button copy to pass 4.5:1.

- [x] **Step 6: Verify GREEN**

Run the focused token test and expect all assertions to pass.

- [x] **Step 7: Write failing page-shell test**

Render `Page` and assert that the `TYPEFIELD` brand link, `Every image has a language.` heading, and `Create yours` link are present.

- [x] **Step 8: Verify RED**

Expected: FAIL because `app/page.tsx` does not exist.

- [x] **Step 9: Implement the minimal semantic shell**

Create the root layout with Geist fonts, Indonesian-ready metadata, and global paper tokens. Create a server-rendered home page containing a single-line navigation and a compact non-animated introduction linking to `/create`.

- [x] **Step 10: Verify GREEN and commit**

Run focused tests, lint, and typecheck. Commit:

```powershell
git add .
git commit -m "feat: establish TYPEFIELD foundation"
```

---

### Task 2: Perceptual image analysis

**Files:**
- Create: `engine/types.ts`
- Create: `engine/luminance.test.ts`
- Create: `engine/luminance.ts`
- Create: `engine/sample-grid.test.ts`
- Create: `engine/sample-grid.ts`

**Interfaces:**
- Produces: `PixelBuffer`, `ToneSettings`, `GridSample`, `relativeLuminance()`, `applyTone()`, and `sampleGrid()`.
- Consumes: plain `Uint8ClampedArray` pixel data, with no browser globals.

- [x] **Step 1: Write failing luminance tests**

Cover pure black, pure white, transparent pixels composited onto paper-white, contrast around midpoint, gamma behavior, and clamping to `[0, 1]`.

- [x] **Step 2: Verify RED**

Expected: FAIL because `engine/luminance.ts` does not exist.

- [x] **Step 3: Implement minimal luminance functions**

Use sRGB linearization and Rec. 709 coefficients `0.2126`, `0.7152`, and `0.0722`. Composite alpha against a configurable background luminance before tone adjustment.

- [x] **Step 4: Verify GREEN**

Run only `engine/luminance.test.ts` and expect all cases to pass.

- [x] **Step 5: Write failing sampling tests**

Create tiny deterministic pixel buffers to prove that `sampleGrid()`:

- preserves left-to-right cell order,
- averages pixels inside each cell,
- derives row count from image aspect and glyph cell aspect,
- returns a normalized local edge score,
- rejects invalid dimensions and column counts.

- [x] **Step 6: Verify RED**

Expected: FAIL because `sampleGrid()` is missing.

- [x] **Step 7: Implement grid sampling**

Use bounded integer cell rectangles. Calculate average luminance per cell and a lightweight gradient from neighboring cell luminance. Keep the result deterministic and free from Canvas dependencies.

- [x] **Step 8: Verify GREEN, refactor, and commit**

Run both engine test files, then the full suite. Commit:

```powershell
git add engine
git commit -m "feat: add perceptual image sampling"
```

---

### Task 3: Typographic field model

**Files:**
- Create: `engine/glyph-field.test.ts`
- Create: `engine/glyph-field.ts`

**Interfaces:**
- Consumes: `GridSample[]`, grid dimensions, source text, and `FieldSettings`.
- Produces: `GlyphField` with immutable `GlyphCell` entries containing `glyph`, `ink`, `scale`, `edge`, `depthBand`, `column`, and `row`.

- [x] **Step 1: Write failing text-normalization tests**

Prove that empty or whitespace-only input falls back to `TYPEFIELD`, repeated whitespace collapses to one space, and Unicode grapheme content remains intact.

- [x] **Step 2: Verify RED**

Expected: FAIL because the glyph-field module does not exist.

- [x] **Step 3: Implement text normalization**

Use `Intl.Segmenter` when available and `Array.from` as a deterministic fallback. Do not remove meaningful spaces from the stream.

- [x] **Step 4: Write failing field-mapping tests**

Assert that dark samples create higher ink than light samples, edge emphasis increases local ink without exceeding `1`, invert reverses tonal mapping, glyphs follow source-text order, and depth bands are stable.

- [x] **Step 5: Verify RED**

Expected: FAIL because `buildGlyphField()` is missing.

- [x] **Step 6: Implement minimal field mapping**

Map darkness to ink with threshold softness, add the edge contribution, derive three tonal depth bands, and cycle through the normalized grapheme stream.

- [x] **Step 7: Verify GREEN, refactor, and commit**

Run the focused file and full suite. Commit:

```powershell
git add engine
git commit -m "feat: map image samples to typographic fields"
```

---

### Task 4: Canvas renderer and browser adapter

**Files:**
- Create: `engine/render-field.test.ts`
- Create: `engine/render-field.ts`
- Create: `engine/browser-image.test.ts`
- Create: `engine/browser-image.ts`

**Interfaces:**
- Produces: `renderGlyphField(context, field, options)`, `validateImageFile(file)`, and `decodeImageFile(file)`.
- Consumes: `GlyphField`, a narrow `CanvasTextContext` interface, and browser `File` input.

- [x] **Step 1: Write failing renderer command tests**

Use a small recording context implementing only `save`, `restore`, `fillRect`, `fillText`, `setTransform`, and required style properties. Assert paper clearing, one draw command per visible glyph, stable baselines, and foreground alpha derived from cell ink.

- [x] **Step 2: Verify RED**

Expected: FAIL because the renderer module is missing.

- [x] **Step 3: Implement the Canvas 2D adapter**

Keep layout arithmetic in the engine. Avoid React, DOM queries, animation state, and global canvas access.

- [x] **Step 4: Write failing file-validation tests**

Cover JPG, PNG, WebP, unsupported MIME type, empty file, and files larger than 20MB.

- [x] **Step 5: Verify RED**

Expected: FAIL because the browser image adapter is missing.

- [x] **Step 6: Implement validation and decoding**

Return structured validation results. Decode with `createImageBitmap` and produce an actionable unsupported-browser error if unavailable.

- [x] **Step 7: Verify GREEN and commit**

Run all engine tests. Commit:

```powershell
git add engine
git commit -m "feat: render typographic fields on canvas"
```

---

### Task 5: Minimal local-first studio

**Files:**
- Create: `components/studio/field-canvas.tsx`
- Create: `components/studio/field-canvas.test.tsx`
- Create: `components/studio/generator-studio.test.tsx`
- Create: `components/studio/generator-studio.tsx`
- Create: `app/create/page.test.tsx`
- Create: `app/create/page.tsx`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: image decoding, grid sampling, field mapping, and canvas rendering from Tasks 2-4.
- Produces: accessible `/create` workflow with upload, phrase, density, contrast, invert, preview, and inline error states.

- [x] **Step 1: Write failing studio empty-state test**

Assert a labeled file input, a labeled phrase input, a labeled density control, privacy copy, and a canvas description.

- [x] **Step 2: Verify RED**

Expected: FAIL because the studio component is missing.

- [x] **Step 3: Implement empty state and control structure**

Use a two-column print-table composition on desktop and a one-column stack below 768px. Keep the canvas first on mobile. Use native form controls with visible focus rings.

- [x] **Step 4: Write failing validation-state test**

Upload a text file and assert an inline `Use a JPG, PNG, or WebP image.` message linked to the input with `aria-describedby`.

- [x] **Step 5: Verify RED and implement validation**

Connect `validateImageFile()` and keep errors local. Do not log file content or metadata.

- [x] **Step 6: Connect successful preview rendering**

Decode the file, draw an analysis-sized source canvas, create a plain pixel buffer, sample the grid, build the field, and render the output canvas. Cancel stale async results with a monotonically increasing request id.

- [x] **Step 7: Add route test and route shell**

Assert that `/create` presents `Rewrite your image.` as the page heading and includes the studio.

- [x] **Step 8: Verify the complete foundation**

Run:

```powershell
npm run test:run
npm run lint
npm run typecheck
npm run build
```

Expected: all commands exit with code 0 and no warnings from application code.

- [x] **Step 9: Commit**

```powershell
git add .
git commit -m "feat: add local-first typography studio"
```

## Plan Self-Review

- Spec coverage: covers Phase 0 and the application foundation only. Hero parallax, portfolio sections, worker offloading, export, and advanced controls belong to later focused plans.
- Completeness scan: every code-changing step includes an exact behavior, command, or interface.
- Type consistency: Tasks 2-5 pass `PixelBuffer` to `sampleGrid()`, `GridSample[]` to `buildGlyphField()`, and `GlyphField` to `renderGlyphField()`.
- Risk boundary: Canvas decoding stays in a browser adapter, while the core algorithm remains deterministic and testable in Node.
