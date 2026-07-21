# TYPEFIELD Master Build Plan — Path to Awwwards Submission

Status: Master planning document, owner Claude, full control per user
direction (2026-07-20). Codex's parallel-work protocol is retired as of
this document — there is one owner, one branch (`feat/home-section-1`),
one workspace (`D:\iza-porto-2`).

This plan exists to answer one question completely: **what has to be
built, in what order, with what assets, so that every remaining
component on this site has a considered, non-generic reason for the way
it moves, looks, and is structured** — not just the sections already
designed (1–3), but everything through the closing CTA, the studio's
remaining controls, and the optional case-study route.

## 0. What changes starting now

- Single branch: `feat/home-section-1`, single workspace: `D:\iza-porto-2`.
  The isolated worktree (`worktree-docs+gsap-motion-mapping`) is retired;
  everything useful in it is already present here (verified: every
  commit unique to that branch has an equivalent, already cherry-picked
  commit on `feat/home-section-1`, confirmed via `git log
  feat/home-section-1..worktree-docs+gsap-motion-mapping` returning
  nothing left unintegrated).
- The Codex/Claude ownership matrix in
  `docs/superpowers/specs/2026-07-20-codex-claude-parallel-work-protocol-design.md`
  no longer applies going forward. That document stays in the repo as a
  historical record of how Sections 1–3 and the studio motion were
  actually built; it is not deleted, only superseded.
- One correction carried forward from Codex's own review (commit
  `c3b46fb`, "correct section three gsap direction") applies to every
  section below that needs responsive (desktop vs. mobile) motion
  branching: use `gsap.matchMedia(scopeRef)` for both the responsive
  split **and** the scoping/cleanup context. `ScrollTrigger.matchMedia()`
  is deprecated since GSAP 3.11 and must not appear anywhere in this
  codebase. Sections without a structural (pin vs. no-pin) responsive
  difference keep the plain `gsap.context()` pattern already proven in
  `components/studio/studio-motion.ts`.

## 1. Current build status (audited against the actual repository, not assumed)

| Area | Status | Evidence |
|---|---|---|
| Navigation | Built | `components/home/navigation/site-navigation.tsx` |
| Section 1 — Distance Hero | Built, including layered artwork, hero copy, static motion boundary, tested | `components/home/sections/distance-hero/**`, `public/artworks/hero/typefield-architecture-*.webp` |
| Section 2 — A Photograph, Rewritten | Built (comparison frame + section shell), hardened | `components/home/sections/photo-rewritten/**` |
| Section 3 — How the Image Becomes Type | **Designed and corrected, not built.** Approved spec at `docs/superpowers/specs/2026-07-20-section-3-live-field-assembly-design.md` (as amended by commit `c3b46fb`) | No `components/home/sections/how-it-becomes-type/**` exists yet |
| Section 4 — Words Change the Image | **Research assigned, not started.** Task note at `docs/superpowers/notes/2026-07-20-claude-home-s4-research-task.md` | No spec, no plan, no component |
| Section 5 — Control the Material | Not started. Motion signature already chosen in the motion-mapping doc (elastic-settle knobs + `quickSetter`), layout/copy/assets not designed | — |
| Section 6 — Selected Fields (gallery) | Not started. Motion signature already chosen (`MotionPathPlugin` thumbnail flow) | — |
| Section 7 — The Generator (inline demo) | Not started. Motion signature already chosen (`Flip` state machine) | — |
| Section 8 — Local by Default | Not started. Motion signature already chosen (`DrawSVGPlugin` pipeline) | — |
| Section 9 — Make Your Own Field (closing) | Not started. Motion signature already chosen (`SplitTextPlugin` word stagger) | — |
| Footer | Not started. Motion signature already chosen (plain fade, deliberately the quietest motion on the page) | — |
| Studio (`/create`) core controls | Built and animated (upload, phrase, density, contrast, invert) | `components/studio/**` |
| Studio remaining controls | Not started: crop/focal tool, zoom, before/after, export flow, mobile sheet, the seven v1 controls beyond density/contrast/invert | `docs/superpowers/specs/2026-07-19-gsap-motion-mapping-design.md` section 4, rows marked "Not built yet" |
| `/work/[slug]` case study | Not started, and blueprint-gated: "add after at least three strong portfolio pieces exist" | `PROJECT_BLUEPRINT.md` section 6 |
| Portfolio artwork (Section 6 content) | **Zero assets exist.** Blueprint wants four to six finished source/output pairs | `public/artworks/` contains only the hero set |

Sections 4 through 9, the footer, the remaining studio controls, and the
work page are the actual scope of this plan. Sections 1–3 are referenced
only to keep the whole page coherent.

## 2. Global principles every remaining component must satisfy

These are not new — they are the rules already proven on Sections 1–3
and the studio, restated here so nothing built next drifts from them.

1. **GSAP only**, no `motion/react`. One signature technique per
   section (enforced by the table in
   `docs/superpowers/specs/2026-07-19-gsap-motion-mapping-design.md`
   section 3.0) — nothing built below may reuse `ScrambleTextPlugin`
   (Section 4's), `Flip` (Section 7's), `DrawSVGPlugin` (Section 8's),
   `SplitTextPlugin` (Section 9's), or `MotionPathPlugin` (Section 6's)
   outside its assigned section.
2. **`gsap.matchMedia()`, not `ScrollTrigger.matchMedia()`**, for any
   section whose desktop and mobile compositions are structurally
   different (a pin exists on one side, not the other) — see section 0.
3. **Every section ships four states**: entrance, active/interactive,
   reduced-motion end-state, and failure/no-JS fallback. A section is
   not "done" if only the happy path exists.
4. **`data-gsap` hooks are the contract.** Every animated element gets
   one, matching the naming already established
   (`home-s{n}-{element}`). No implementation starts without the hook
   list being decided first (this plan decides them below for every
   remaining section).
5. **No component is "just a fade-in."** Every section below states, in
   one sentence, the one thing about it that could not be swapped for a
   generic template section without losing something true about
   TYPEFIELD specifically. If that sentence cannot be written honestly,
   the section is not ready to build.
6. **One horizontally-driven section total** (Section 6), one live-data
   section total (Section 3) — no remaining section may add a second of
   either.
7. **Real assets before real motion.** No section's live build starts
   until the exact image/asset it needs is either already in
   `public/artworks/` or has an assigned production step in section 3 of
   this plan.

## 3. Master asset production list

Every visual asset the remaining site needs, in one place, so asset
production can run ahead of component work rather than blocking it
section by section.

| Asset | Used by | Production note |
|---|---|---|
| Portfolio pieces (4–6 source/output pairs), varied ratios, varied source type (portrait, architecture, landscape, still life, gesture, silhouette) per `PROJECT_BLUEPRINT.md` section 14 | Section 6 gallery | The single largest content gap on the site. Each pair needs: licensed/owned source photo, the engine's real output (generated via the studio or a script calling the same `engine/**` functions, never hand-faked), exact text source used, saved render settings, alt description. This must be produced before Section 6 can be built at all — Section 6's component work should not start until at least four pairs exist. |
| Section 4 canvas source image + the three text-source outputs (repeated word, short sentence, character ramp) rendered from it | Section 4 | One source image (reuse an existing portfolio pair once available, or the hero civic-architecture source for continuity), three pre-rendered reference frames for design/QA comparison, generated the same way as portfolio pieces. |
| Section 5 live specimen source image | Section 5 | One source image; the section renders live via the engine (same architecture question as Section 3 — see section 8 of this plan), so only one source image is needed, not pre-rendered frames, unless the same performance-driven fallback pattern from Section 3 is adopted here too (recommended, see section 8). |
| Section 7 inline-demo empty-state illustration | Section 7 | No illustration needed — the empty state is the dropzone itself (per blueprint section 7, "one clear upload target"), not a decorative graphic. Explicitly not an asset to produce. |
| Section 8 pipeline diagram (file → browser worker → export) | Section 8 | An SVG, not a raster image, because `DrawSVGPlugin` (this section's signature) animates stroke paths — it must be authored as SVG with real, separate path elements per node/connector, not a flattened PNG. |
| Section 9 closing sample artwork | Section 9 | Reuse the single strongest portfolio piece from Section 6 rather than producing a seventh unique piece — the closing section's job is to land the idea one more time, not introduce new content. |
| Section 3 fallback image (`home-s3-fallback-image`) | Section 3 | Already scoped in the approved design spec section 8: one static PNG at the "Render the field" checkpoint, generated offline from the real engine, doubling as the mobile "frame 4" and the failure/reduced-motion image. |
| Section 3 mobile frames 1–3 | Section 3 | Same offline-generation approach, three more checkpoints from the same source. |

No asset in this table is a decorative stock photo. Every one is either
a real engine output or an SVG built for the specific animation
technique that touches it — this is the concrete meaning of "nothing
ordinary in any component."

## 4. Section 3 — How the Image Becomes Type (ready to build)

Design is approved (with Codex's `gsap.matchMedia()` correction folded
in). No new planning needed here; this plan only sequences it: it is
next in line for an implementation plan and build, because it is the
only remaining section with zero open design questions. Build order in
section 14 below reflects that.

Non-generic sentence: *the canvas is computing the real transformation
from the real engine, live, capped and quantized to a proven frame
budget — not four pre-rendered photos crossfading.*

## 5. Section 4 — Words Change the Image

Research is assigned but not complete (`CLAUDE-HOME-S4-MOTION-RESEARCH-04`).
This plan does not pre-empt that research's conclusions — it schedules
it and states the constraints the eventual design must satisfy, since
the research task itself already raises exactly the right questions
(coherent `Flip`+`ScrambleText` hierarchy, honest text-vs-canvas
relationship, selector state model).

Non-generic sentence to satisfy, whatever the research recommends: *the
same portrait must visibly change character — not just crossfade — when
the visitor swaps the words feeding it, proving text is material, not
metadata.*

Planning constraints for whoever executes the research and eventual
design:
- Must resolve, not duplicate, the `Flip`/`ScrambleTextPlugin` overlap
  already flagged in the motion-mapping doc.
- Must state plainly which visible change is real engine output
  (`buildGlyphField` re-run with a new phrase) versus which is motion
  polish (the selector's active-state indicator) — the failure mode to
  avoid is a page that implies the text scramble effect itself performs
  the image conversion.
- Selector must be a real form control (native radio group or
  ARIA-compliant tab pattern), not three unlabeled `<div>`s.

## 6. Section 5 — Control the Material

Motion signature already fixed in the motion-mapping doc: elastic-settle
control knobs + `gsap.quickSetter` for direct, per-frame render updates
with no React state in the hot path. What this plan adds is the layout
and asset decision the motion doc didn't cover.

**Composition:** full-width live specimen canvas with a slim control
rail (blueprint section 7), six controls: density, contrast, glyph size,
line spacing, invert, text source.

**Non-generic sentence:** *every control changes the same living image
in place, with zero React re-render between drag and pixel — this reads
as touching material, not filling out a settings form.*

**Architecture question, inherited from Section 3's review:** Section 5
also needs live engine recomputation on user input (not scroll). Apply
the same precompute-once-interpolate-cheap-values discipline from the
Section 3 design: `sampleGrid()` runs once when the section mounts (or
once per new source image, if this section lets a visitor try their own
upload — recommend it does not; use one fixed specimen image, per
blueprint section 7's "As the visitor drags one control, the artwork
responds in place," which does not require upload). `buildGlyphField`
and `renderGlyphField` re-run on `input` events, throttled to
animation-frame timing via `requestAnimationFrame`, not on every native
`input` tick (sliders can fire many events per frame on some browsers).

**Proposed `data-gsap` hooks:** `home-s5-headline`, `home-s5-specimen`,
`home-s5-rail`, `home-s5-control-density`, `-contrast`, `-glyph`,
`-spacing`, `-invert`, `-textsource` (already listed in the
motion-mapping doc section 3.6 — no change needed there).

**Asset:** one specimen source image (see section 3 of this plan).

## 7. Section 6 — Selected Fields (the portfolio gallery)

Motion signature already fixed: `MotionPathPlugin`, cards traveling
along an authored arc rather than a straight horizontal track (the
motion-mapping doc section 3.7, researched from a real Codrops
tutorial). This is the section most blocked by missing content — see
section 3 of this plan. No component work should start until at least
four portfolio pairs exist.

**Non-generic sentence:** *the one horizontally-driven section on the
homepage moves along a hand-authored curve instead of a flat scroll-jack
track, and it exists at all only because the work in it is real,
licensed, produced output — not stock placeholders standing in for a
"coming soon" gallery.*

**Composition:** four to six cards, varied image ratios preserved (not
cropped to a uniform grid), each with title, source-type tag, optional
text-source note — no photo-credit captions, no labels over the
artwork, per blueprint section 7 rules.

**Proposed `data-gsap` hooks:** already defined in motion-mapping doc
section 3.7 (`home-s6-pin`, `home-s6-path`, `home-s6-card-N`,
`home-s6-card-N-title`/`-tag`).

**Blocking dependency:** portfolio asset production (section 3 above).
This is the one section in this plan where the component work is
genuinely gated on content production finishing first, not just
sequenced after it for convenience.

## 8. Section 7 — The Generator (inline demo)

Motion signature already fixed: `Flip`-driven state machine across
empty/loading/success/error, because those four states are real DOM
layout changes, not opacity swaps (motion-mapping doc section 3.8,
already revised once this session to fix an accessibility regression
class — see the studio's own `autoAlpha`-vs-`opacity` lesson in section
9 below, which applies here too).

**Non-generic sentence:** *the visitor's own upload gets a real, reduced-
resolution render through the same engine as the full studio — this is
the first moment of ownership the blueprint asks for, not a demo video
standing in for the product.*

**Composition:** upload dropzone, one phrase input, one medium-resolution
preview, "Open studio" continuation CTA. Per blueprint section 7, the
inline demo intentionally does not expose every setting.

**Accessibility carry-forward from the studio build:** container-level
`Flip`/entrance animation must animate `opacity` only, never `autoAlpha`,
on any element that must stay in the accessibility tree throughout
(the dropzone's accessible name, the eventual `role="alert"` error text)
— this was a real bug found and fixed in the studio implementation
(`components/studio/studio-motion.ts`) and must not be reintroduced
here.

**Proposed `data-gsap` hooks:** already defined in motion-mapping doc
section 3.8.

## 9. Section 8 — Local by Default

Motion signature already fixed: `DrawSVGPlugin`, the pipeline diagram's
connector lines draw themselves on (motion-mapping doc section 3.9).

**Non-generic sentence:** *the only proof offered for a privacy claim is
a real, literal diagram of the actual architecture — file to browser
worker to export — drawn with the same restraint as a technical
schematic, not a padlock icon.*

**Composition:** sparse statement ("Your image stays in your browser."),
one real technical visual — the SVG pipeline from the asset list above.
This claim is only made if true: this plan's acceptance criterion for
this section is that whoever implements it confirms no upload or
analytics path transmits the image before this copy ships (blueprint
section 7 already states this explicitly as a hard requirement, not a
suggestion).

**Proposed `data-gsap` hooks:** already defined in motion-mapping doc
section 3.9.

## 10. Section 9 — Make Your Own Field (closing)

Motion signature already fixed: `SplitTextPlugin`, per-word stagger
reveal on the closing headline, the only per-word text treatment on the
page (motion-mapping doc section 3.10).

**Non-generic sentence:** *this is the only section allowed to feel
oversized and declarative, because everything before it earned the
right to end on one image and one word at a time — using the one text
technique reserved for exactly this moment keeps it from feeling like
every other section's headline.*

**Composition:** one strong sample output (reuse from Section 6's set,
per the asset list above — no new artwork produced for this section),
closing headline, one primary CTA, no second CTA with the same intent.

**Proposed `data-gsap` hooks:** already defined in motion-mapping doc
section 3.10.

## 11. Footer

Motion signature already fixed: plain `gsap.to` opacity fade, no
transform at all — deliberately the quietest motion on the page,
closing the way the page opened calmly (motion-mapping doc section
3.11).

**Non-generic sentence:** *the footer is the one place on the page that
refuses to perform — after nine sections that each earned a distinct
motion signature, the absence of one here is itself the choice.*

No new assets needed. Content: necessary links only, per blueprint
section 7.

## 12. Studio — remaining controls

The studio ships today with five of the twelve v1 controls animated
(upload, phrase, density, contrast, invert) plus the preview
stage/empty/loading states. What remains, per
`docs/superpowers/specs/2026-07-19-gsap-motion-mapping-design.md`
section 4's "Not built yet" rows:

| Control | Signature (already specified in the motion-mapping doc) | Non-generic note |
|---|---|---|
| Glyph scale, letter spacing, line height, threshold softness, edge emphasis, foreground/background color | Same staggered entrance group as the existing controls | These extend the existing pattern, not a new one — deliberately consistent, since a workspace's controls should feel like one family, unlike the homepage's per-section variety. |
| Crop and focal-point tool | `Draggable` with `bounds`/`liveSnap`, no inertia (opposite config from Section 2's inertia-drag, by design) | Precision over feel, because this tool sets export framing, not a narrative moment. |
| Zoom, before/after toggle | Simple entrance; before/after uses a quick invert-flash swap echoing the studio's own Invert control, not a plain crossfade | Ties a UI transition back to a real control the visitor already understands. |
| Export action, spinner, success state | Rotation spinner during export, `back.out` scale-in on success confirmation | Matches the print-proofing brand language (blueprint section 5) rather than a generic spinner-then-checkmark pattern used everywhere. |
| Mobile settings sheet, sticky export bar | Slide-in sheet, appears-once-valid export bar | Standard mobile workspace pattern — this is one place where "boring and correct" is the right choice, not everything needs a signature move. |

No new assets required. This work can proceed independently of the
homepage sections and does not block or get blocked by any of them.

## 13. `/work/[slug]` case study route

Blueprint-gated: do not start until at least three strong portfolio
pieces exist (same content dependency as Section 6). Layout and motion
already specified in the motion-mapping doc section 5 (scale-from-center
reveal, deliberately the calmest page in the whole map). No further
planning needed until Section 6's content exists — revisit this section
of the plan once that gate clears.

## 14. Build sequencing

1. **Portfolio asset production** (section 3 of this plan) — starts
   immediately, in parallel with everything else, because it is the
   longest lead time item and the hardest blocker (Section 6, Section 9,
   and the eventual work-page route all depend on it).
2. **Section 3 implementation** — design is already approved; write the
   implementation plan (per the existing spec's own acceptance criteria,
   including running the section 6 benchmark protocol before the live
   canvas ships) and build it. No dependency on anything else.
3. **Section 4 research → design → implementation**, in that order,
   each gated on the previous per this project's established
   brainstorm-then-plan-then-build discipline. Can run in parallel with
   Section 3's build once research starts, since they touch different
   files.
4. **Section 5 implementation** — layout and motion are both specified
   in this plan; write an implementation plan and build. Independent of
   Sections 3–4.
5. **Section 7 and Section 8** — both fully specified in this plan
   (motion signature already fixed, layout already in the blueprint, and
   Section 8's asset is a self-contained SVG with no content
   dependency). Can build in either order, independent of the gallery.
6. **Section 6 build** — starts once step 1 produces at least four
   portfolio pairs, not before.
7. **Section 9 and the footer** — both trivially fast once Section 6
   exists (Section 9 reuses its content, the footer needs no content at
   all) — sequence last among the homepage sections.
8. **Studio remaining controls** — fully independent of the homepage;
   can run in parallel with any of the above at any time.
9. **`/work/[slug]`** — only after step 6 completes and at least three
   pieces are confirmed strong enough per the blueprint's own bar.

Steps 2, 3 (research phase), 4, 5, and 8 have no dependency on step 1 or
on each other and can all be worked in parallel from today.

## 15. Self-review against the original instruction

The user's instruction was: full control, planning covering asset
creation through component creation, all detailed, nothing ordinary in
any component. Checked against this document:

- **Asset creation:** section 3 lists every remaining visual asset the
  site needs, with a production method for each (real engine output or
  authored SVG, never a stock placeholder), and flags which sections are
  blocked on which assets.
- **Component creation, all detailed:** sections 4–13 cover every
  remaining piece of the site — six homepage sections, the footer, five
  studio control groups, and the gated case-study route — none skipped,
  none deferred to "later" without an explicit reason (Section 4's full
  design and the work-page route are the only two genuinely gated items,
  and both have a stated reason and a stated unblock condition).
- **Nothing ordinary in any component:** every section above states one
  specific, falsifiable sentence about why it is not a generic template
  section, grounded in either an already-researched GSAP technique
  (Sections 3, 6, 7, 8, 9, footer) or a stated design constraint this
  plan adds (Sections 4, 5, studio controls). The one deliberate
  exception is the studio's own remaining sliders and the mobile
  settings sheet, which this plan explicitly argues *should* be
  ordinary, because consistency within a workspace and correctness on
  mobile are the right choices there — this is stated outright rather
  than silently violating the "nothing ordinary" instruction.
- **Full control:** section 0 states plainly that the parallel-work
  split with Codex is retired, one branch and one workspace are now in
  effect, and confirms (via the git log comparison performed before
  writing this plan) that no prior work was lost in that transition.

Nothing in this plan is marked `TBD`. Every open question (Section 4's
final direction, the exact quantization/benchmark numbers for Section 3
and 5, portfolio image selection) has a recommended next step and an
owner (the next implementation plan for that section), not an
unresolved blank.
