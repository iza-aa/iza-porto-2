# Homepage Section 3 Design — Live Field Assembly

Task ID: `CLAUDE-HOME-S3-DESIGN-03`
Status: Design candidate, pending Codex and user approval. Not implemented.
No file outside this document and its companion handoff note was created
or modified to produce it.

## 1. Purpose and visitor takeaway

Section 3 is the credibility beat of the homepage: after Section 1
establishes the distance idea and Section 2 states the premise in plain
language, Section 3 must prove the transformation is real, not a
metaphor. A visitor should leave this section believing one specific
thing: **the artwork on screen is being computed from the photograph in
front of them, using the same engine the studio uses**, not assembled
from four pre-made illustrations. That belief is the entire purpose of
choosing a live-data architecture at all; every performance decision
below exists to protect it without breaking the frame budget.

## 2. Approved working copy

Section heading (from `PROJECT_BLUEPRINT.md` section 7, unchanged):
"How the Image Becomes Type."

Four verb labels (unchanged from the blueprint, confirmed against
`PROJECT_BLUEPRINT.md` section 7 and reused in
`docs/superpowers/research/2026-07-20-home-section-3-motion-research.md`
section 3):

1. Sample light
2. Find structure
3. Set the words
4. Render the field

No new copy is introduced in this design. If Codex needs a one-line
section intro for SEO/no-JS context, that is homepage-copy scope and
belongs to Codex's Section 3 build task, not this spec.

## 3. Compositions

**Desktop/tablet (matchMedia `(min-width: 768px)`):** artwork canvas
fixed on one side (per blueprint section 7, "the artwork stays fixed on
one side while the transformation passes through four named states"),
verb-label rail and progress rail on the other side, inside a pinned
wrapper.

**Mobile (below 768px):** no pin, no live canvas recomputation. Four
static, pre-rendered snapshot frames (produced at build/content time
from the same source image at the four progress checkpoints below)
stack vertically, each with a plain fade/slide-up reveal on normal
in-view scroll, captioned with its verb label as static text. Justified
in section 8.

**Reduced motion (any viewport):** the canvas (or, if canvas
initialization failed, the fallback `<img>`) shows only the final
"Render the field" state, immediately, at full opacity. The four verb
labels render as a plain static list beneath it. No `ScrollTrigger` is
created.

**No JavaScript:** a server-rendered `<img>` of the final "Render the
field" state is always present in markup (see section 9). If GSAP or the
engine never initializes client-side, this image is what the visitor
sees, permanently. It is never removed from the DOM speculatively —
only hidden after the canvas has successfully painted a frame.

## 4. Numbered entrance / pin / exit sequence

1. Section scrolls into view unpinned, `start: "top 80%"`. The static
   fallback `<img>` (final state) is visible; the canvas has not yet
   mounted its live sequence. Verb-label rail is present but dim; the
   "Skip transformation sequence" link is in the tab order (visually
   hidden until focused).
2. On entering view, the client mounts: decodes the section's source
   image, runs `sampleGrid()` **exactly once** at a fixed column count
   (see section 5), and swaps the canvas in over the fallback image once
   the first frame paints successfully. If this step fails, the fallback
   image simply stays — no error state is shown to the visitor.
3. `ScrollTrigger` pin engages, `start: "top top"`, `end: "+=350%"`,
   `scrub: 0.7`. Wrapper height is `~450dvh` to give the 350% scrub range
   room plus normal entrance/exit slack.
4. Scroll progress 0.00–0.25: `buildGlyphField()` is called with
   `edgeEmphasis: 0`, `threshold` and `softness` at their loosest
   (softest) setting, `invert: false`, against the cached grid. Reads as
   a coarse, low-contrast tonal image. "Sample light" label active.
5. Progress 0.25–0.50: `edgeEmphasis` interpolates 0 → target; structure
   becomes visible in the density pattern. "Find structure" label
   active.
6. Progress 0.50–0.75: `threshold`/`softness` tighten toward their
   calibrated final values, glyph density sharpens. "Set the words"
   label active.
7. Progress 0.75–1.00: all `FieldSettings` reach the exact values a real
   studio export at this column count would use. "Render the field"
   label active, canvas `aria-label` and `aria-current` on the label
   both update to the final state.
8. `end: "+=350%"` reached, pin releases, normal scroll continues into
   Section 4. The canvas is left rendered at its final frame (no reset
   on scroll-back-up beyond re-entering the scrub range, which is
   `ScrollTrigger`'s native behavior for a scrubbed timeline).

## 5. Canvas data flow and the chosen architecture

`CLAUDE-HOME-S3-MOTION-RESEARCH-02`'s research proposed calling
`sampleGrid()` and `buildGlyphField()` on every `onUpdate` tick. Reading
the actual engine interfaces for this design changes that:

- `engine/sample-grid.ts`, `sampleGrid()`: iterates every pixel of the
  analysis buffer to compute per-cell average luminance
  (`calculateCellLuminance` runs a nested loop over each cell's source
  pixels), then applies `edge` detection per cell. Its cost scales with
  **source image resolution**, not with any `FieldSettings` value. Tone
  (`brightness`/`contrast`/`gamma`, via `applyTone`) is baked into the
  returned luminance during this same pass — it is not a cheap
  post-process. This is the expensive step.
- `engine/glyph-field.ts`, `buildGlyphField()`: a single `.map()` over
  the already-sampled grid, applying `edgeEmphasis`, `threshold`,
  `softness`, and `invert` per cell with plain arithmetic. Its cost
  scales with **cell count** (`columns × rows`), not image resolution,
  and does not touch the source pixels at all. This is cheap.
- `engine/render-field.ts`, `renderGlyphField()`: iterates every cell
  with non-zero ink and calls `context.fillText()`. Because `fontSize`
  is computed per cell from `cell.scale`, `context.font` is reassigned
  on nearly every iteration (`context.font = `${formatPixelSize(fontSize)}px
  ${fontFamily}``, `engine/render-field.ts` line 64) — canvas font-state
  changes are comparatively expensive, and this loop cannot avoid them
  as written. This is the second expensive step, and it scales with
  **cell count**, independent of image resolution.

**Chosen architecture:** option 1 from the task (precompute stable
sampling data once, interpolate only cheap render-state during scroll),
with one addition the task's option 2 covers implicitly — a bounded
quantization applied specifically to the render step, because
`renderGlyphField`'s per-cell font churn is expensive enough that
calling it on every `onUpdate` tick (which can fire many times inside a
single animation frame during a fast scrub) is not safe to assume free
without evidence, and no benchmark was run to justify doing otherwise.

Concretely:

1. **Column count is fixed for the whole sequence, decided once, never
   changed by scroll or resize.** The research doc's "columns ramps
   low → high" idea is rejected: `sampleGrid()`'s `columns` argument
   determines the sample count, and there is no cheap way to grow a
   coarse grid into a finer one without re-sampling. Recommended value:
   the studio's own default of 84 columns (`components/studio/
   generator-studio.tsx`'s initial `columns` state), so Section 3
   demonstrates the exact resolution a first-time studio visitor will
   see, not an artificially different one.
2. **`sampleGrid()` runs exactly once**, when the section's client
   module mounts (step 2 in section 4), against a fixed analysis-buffer
   resolution consistent with the cap already used in
   `components/studio/field-canvas.tsx` (`fittedDimensions(..., 720)`).
   Its result is cached for the life of the section.
3. **Scroll progress interpolates only `buildGlyphField()`'s cheap
   settings** — `edgeEmphasis`, `threshold`, `softness` — against the
   cached grid. `sampleGrid()` is never called again during scroll.
4. **`renderGlyphField()` calls are quantized, not tied 1:1 to
   `onUpdate`.** Progress is bucketed into a fixed number of steps
   (recommended: 48 across the full `0.7`-scrub timeline — see the
   unresolved-risk note in section 14 for how that number was chosen).
   A render is issued only when `Math.floor(progress * 48)` differs from
   the last rendered step; between steps the canvas simply holds its
   last painted bitmap, which costs nothing.
5. **Resize does not re-sample.** Because column count is fixed
   independent of viewport width, a resize inside the desktop/tablet
   breakpoint only needs to resize the canvas element and recompute
   `cellWidth`/`cellHeight` in `renderGlyphField`'s options — a cheap
   operation — and re-issue one render at the current progress step. It
   never re-runs `sampleGrid()`.

## 6. Performance budgets and benchmark protocol

No frame-rate number is asserted without a measurement plan, per the
task's instruction.

**Budgets to validate before this design may move to implementation:**

- `sampleGrid()` at 84 columns against a 720px-capped analysis buffer:
  budget **under 40ms**, measured once at mount, off the main scroll
  path (it never runs again during scroll, so it does not need to fit a
  16ms frame — it needs to not visibly block the section's entrance
  paint).
- `buildGlyphField()` at 84×~50 cells: budget **under 2ms** per call,
  measured on every quantization step during scrub.
- `renderGlyphField()` at 84×~50 cells: budget **under 8ms** per call
  (half of a 16.6ms frame budget, leaving headroom for `ScrollTrigger`'s
  own work and browser compositing), measured on every quantization
  step during scrub.
- Combined `buildGlyphField` + `renderGlyphField` per quantization step:
  budget **under 10ms**, so a step change lands well inside one frame
  even on a mid-tier device running under load.

**Benchmark protocol (to run before implementation is approved for
build):**

1. Using the existing engine functions directly (no new engine code
   required — this is a benchmark harness, not a UI), call `sampleGrid`,
   `buildGlyphField`, and `renderGlyphField` in a loop wrapped in
   `performance.now()` timers, at the target column count, against a
   representative source photograph.
2. Run on at least: one mid-range 2022-class laptop (Chrome, no
   throttling) and one mid-range Android device or Chrome DevTools'
   "Mid-tier mobile" CPU throttling profile (4x slowdown).
3. Record p50 and p95 durations for each function over at least 100
   calls.
4. If `renderGlyphField`'s p95 exceeds the 8ms budget on the throttled
   profile, reduce the live-sequence column count below the studio
   default (accepting a coarser Section 3 demonstration) rather than
   reducing the quantization step count further — cell count affects
   both cost and visual credibility, and is the correct lever to reduce
   first.
5. This benchmark must be run and its results recorded in the
   implementation plan before Section 3's live-canvas path ships. The
   temporary benchmark script itself must not be committed to the
   repository, per this task's restrictions.

## 7. Accessibility semantics

- Canvas carries `role="img"` and an `aria-label` that updates at each
  of the four label boundaries: `"Typographic artwork, currently at the
  [phase name] stage."` — satisfying `PROJECT_BLUEPRINT.md` section 13's
  existing requirement that the canvas describe the current artwork.
- The four verb labels are real `<button>` elements in the natural tab
  order, not decorative text. The active one carries `aria-current="step"`.
- Clicking or activating (`Enter`/`Space` on) a verb label uses
  `ScrollToPlugin` (`gsap.to(window, { scrollTo: targetY, duration: 0.6
  })`, official GSAP plugin, confirmed free at
  [gsap.com/pricing](https://gsap.com/pricing)) to jump the scrollbar to
  that phase's locked scroll position inside the pin, so a visitor does
  not have to scrub pixel-by-pixel to reach a specific phase.
- A visually-hidden, focus-visible "Skip transformation sequence" link
  is the first focusable element in the section. Activating it moves
  focus to the start of Section 4, letting keyboard and screen-reader
  users bypass the entire pinned block — addressing the documented
  accessibility cost of long pinned sections trapping sequential
  keyboard navigation.
- Keyboard scrub is not required: because the pin is a `scrub` (not an
  autoplaying) sequence, a keyboard user who tabs past the section
  without touching the mouse wheel never triggers it at all; the verb
  labels and skip link are the section's real keyboard interface.

## 8. Failure and no-JavaScript fallbacks

- **No JavaScript:** a server-rendered `<img data-gsap="home-s3-
  fallback-image" src="/artworks/section-3-field-fallback.png" alt="...">`
  of the final "Render the field" state is always present in the
  section's markup. It is the only thing a no-JS visitor ever sees for
  this section.
- **Engine failure at mount** (`sampleGrid`/`buildGlyphField`/
  `renderGlyphField` throw — all three have real `throw new Error(...)`
  paths in the current engine code): caught at the call site, matching
  the existing `onError` callback convention in
  `components/studio/generator-studio.tsx` and
  `components/studio/field-canvas.tsx`. The canvas never mounts; the
  fallback `<img>` from the no-JS case simply stays visible. No visible
  error state is shown on the homepage (unlike the studio, where an
  inline error is appropriate — a marketing section degrading silently
  to a still-correct static image is the right failure mode here).
- **`ScrollTrigger` unavailable or fails to register:** same fallback —
  the section behaves as the no-JS case, static image only, no pin.
- **Reduced motion:** not a failure, but uses the same static final-frame
  presentation intentionally, so the two code paths (reduced motion and
  engine failure) can share one fallback rendering path in
  implementation.

## 9. Component boundaries and proposed file tree

Proposed only — none of these files were created by this task. Follows
the naming convention already established by Codex's Section 2 folder
(`components/home/sections/photo-rewritten/**`, per
`docs/superpowers/specs/2026-07-20-codex-claude-parallel-work-protocol-design.md`
section 4):

```text
components/home/sections/how-it-becomes-type/
  section-three.tsx            server component: static markup, verb
                                label text, the always-present fallback
                                <img>, section heading
  section-three-canvas.tsx     client component: owns the canvas ref,
                                calls sampleGrid once on mount, exposes
                                a render(progress) entry point
  section-three-motion.ts      client module: gsap.context, ScrollTrigger
                                pin/scrub/matchMedia/snap setup, calls
                                section-three-canvas's render(progress)
                                at each quantization step, cleanup
  section-three.module.css
  section-three.test.tsx
```

This mirrors the pattern already proven in
`components/studio/studio-motion.ts` (a dedicated motion module separate
from the rendering component), which is the one existing precedent in
this repository for pairing a GSAP-owning module with a canvas-owning
component.

## 10. `data-gsap` hook contract

```text
home-s3-pin                pinned wrapper (desktop/tablet only, absent
                            entirely on mobile and reduced motion)
home-s3-canvas               the single live-rendering canvas
home-s3-fallback-image       always-present static <img>, hidden once
                            the canvas paints its first frame
home-s3-progress-rail        registration-mark progress tick
home-s3-label-sample         "Sample light" button
home-s3-label-structure      "Find structure" button
home-s3-label-words          "Set the words" button
home-s3-label-field          "Render the field" button
home-s3-skip-link            bypass-block anchor
```

## 11. GSAP plugin ownership and cleanup rules

- Plugins used: `ScrollTrigger` (pin, scrub, `matchMedia`, `snap`) and
  `ScrollToPlugin`. Both are free per
  [gsap.com/pricing](https://gsap.com/pricing), both are already in the
  global `gsap.registerPlugin(...)` call specified in
  `docs/superpowers/specs/2026-07-19-gsap-motion-mapping-design.md`
  global rule 5 — this design adds `ScrollToPlugin` to that list for a
  future amendment (see section 12), it does not re-declare registration
  here.
- All ScrollTrigger/tween creation for this section lives inside
  `gsap.context(fn, sectionRef)`, cleanup via `ctx.revert()` in the
  owning effect's return, identical to the pattern already implemented
  and tested in `components/studio/studio-motion.ts`.
- `ScrollTrigger.matchMedia()` owns the desktop-pinned vs.
  mobile-unpinned split, because the two states are structurally
  different (a pin exists in one, not the other) — matchMedia's own
  breakpoint-change cleanup is what the official ScrollTrigger
  reference recommends for this exact case, rather than manually
  killing and recreating triggers on `resize`.
- No property is ever written by two different owners: the canvas's
  pixel content is owned entirely by `section-three-canvas.tsx`'s
  `render(progress)` function, invoked only from
  `section-three-motion.ts`'s quantized `onUpdate` handler — React never
  holds transformation-progress in state that could trigger a
  competing re-render.

## 12. Reconciliation with the existing motion-mapping spec

`docs/superpowers/specs/2026-07-19-gsap-motion-mapping-design.md`
section 3.4 was **not edited** by this task, per its restrictions. The
table below is for a future task to apply, once this design is approved:

| Existing row (section 3.4) | Disposition |
|---|---|
| `home-s3-pin` | Keep as-is. |
| `home-s3-artwork` ("crossfade between the four visual states... between stacked canvases") | Replace with `home-s3-canvas` (single live-rendering canvas, no stacked crossfade) and add `home-s3-fallback-image`. |
| `home-s3-label-sample` / `-structure` / `-words` / `-field` | Keep the hooks; update behavior column from "crossfade" text swap to: real `<button>`, `aria-current`, `ScrollToPlugin` jump on activation. |
| (none) | Add `home-s3-progress-rail` (new). |
| (none) | Add `home-s3-skip-link` (new). |
| Global rule 5 plugin list | Add `ScrollToPlugin` alongside the existing plugin registration list. |
| Signature table (section 3.0) row "Section 3" | Update description from "ScrollTrigger pin + label crossfade" to "ScrollTrigger pin + live engine recompute (quantized) + ScrollToPlugin label navigation," still distinct from Section 1 and Section 2's signatures. |

## 13. Explicit non-goals

- Re-sampling image pixels (`sampleGrid()`) more than once per section
  mount. Rejected in section 5 with a code-grounded cost justification.
- Changing grid resolution (`columns`) in response to scroll or resize.
  Rejected in section 5 — there is no cheap way to change sample count
  without re-sampling.
- Calling `renderGlyphField()` on every `onUpdate` tick without
  quantization. Rejected in section 5 and 6 pending the benchmark.
- WebGL/shader rendering, thousands of individual DOM glyph nodes,
  pre-baked video scrubbing, cursor-follow particle effects, a second
  horizontally-driven homepage section, and reusing `ScrambleTextPlugin`
  on the verb labels — all carried forward from
  `docs/superpowers/research/2026-07-20-home-section-3-motion-research.md`
  section 6, with reasoning intact there.
- Visible error UI on homepage engine failure (contrast with the
  studio, where an inline error is correct). Section 3 fails silently to
  a still-correct static image.
- Any change to `PROJECT_BLUEPRINT.md`'s existing verb-label copy or
  section ordering.

## 14. Acceptance criteria

- [ ] `sampleGrid()` is called at most once per section mount (verifiable
      by a spy/count assertion in tests once implemented).
- [ ] No scroll-triggered code path calls `sampleGrid()`.
- [ ] `renderGlyphField()` call frequency during a full scrub is bounded
      by the chosen quantization step count, not by `onUpdate` tick
      frequency.
- [ ] The benchmark in section 6 has been run and recorded, with
      `renderGlyphField`'s p95 under budget on the throttled mobile CPU
      profile, before implementation begins.
- [ ] The canvas never mounts without the always-present fallback
      `<img>` already in the DOM first.
- [ ] Reduced motion, engine failure, and `ScrollTrigger`-unavailable all
      resolve to the identical static final-frame presentation.
- [ ] All four verb labels are real, keyboard-operable buttons with
      `aria-current` on the active one.
- [ ] The skip link is the first focusable element in the section and
      moves focus past the entire pinned block.
- [ ] No `data-gsap` hook in section 10 collides with a signature
      technique already assigned to another section in the existing
      motion-mapping spec (`ScrambleTextPlugin` stays Section 4's,
      `DrawSVGPlugin` Section 8's, `SplitTextPlugin` Section 9's,
      `MotionPathPlugin` Section 6's).
- [ ] Mobile presentation requires zero calls to `sampleGrid`,
      `buildGlyphField`, or `renderGlyphField` at scroll time (static
      pre-rendered frames only).

## 15. Unresolved risks and recommended decisions

1. **Which source image does the live sequence use?** Recommendation:
   the same hero portrait asset used in Section 1, for narrative
   continuity — a visitor who just watched that exact photograph
   resolve into type in the hero should recognize it being rebuilt from
   scratch here. Decision needed from whoever owns Section 1's asset
   pipeline (Codex), not blocking this design's approval.
2. **Exact quantization step count (48, proposed).** Chosen as a round
   number giving roughly one visible render update per ~2% of scroll
   progress — fine enough that the transformation reads as continuous,
   coarse enough to stay well inside the per-step performance budget.
   Recommendation: treat 48 as a starting value, tune down only if the
   benchmark in section 6 shows headroom, tune up only if visual
   continuity testing shows visible stepping.
3. **Does a `ScrollToPlugin` jump fight an in-flight scrub tween?**
   Recommendation: before issuing the `scrollTo` jump, kill any tween
   currently driving the scrub position (`gsap.killTweensOf(window)` or
   the equivalent scroller target) so the jump is not immediately
   overridden by residual scrub momentum. This must be verified against
   the real `ScrollTrigger` scrub implementation during planning, not
   assumed correct from this description alone.
4. **Static fallback/mobile snapshot asset production.** Five images are
   implied (one fallback + four mobile checkpoint frames, though the
   fallback and the mobile "Render the field" frame can be the same
   file). Recommendation: generate all of them from one offline run of
   the existing engine functions at the four fixed progress checkpoints,
   not hand-designed separately, so they stay pixel-consistent with what
   the live canvas actually produces.

---

## Confirmation

No file outside `docs/superpowers/specs/2026-07-20-section-3-live-field-
assembly-design.md` and its companion handoff note was created or
modified to produce this design. No production code was changed, no
dependency was installed, no engine, component, app, or lib file was
touched. This document was read against the real interfaces in
`engine/sample-grid.ts`, `engine/glyph-field.ts`, and
`engine/render-field.ts` (read-only) to ensure every technical claim
above matches code that actually exists in the repository.
