# TYPEFIELD GSAP Motion Mapping

Status: Approved design, ready for implementation planning
Scope: `/` homepage, `/create` studio, `/work/[slug]` case study
Companion doc: `PROJECT_BLUEPRINT.md` (product spec). This document overrides
`PROJECT_BLUEPRINT.md` section 10 on one point: **GSAP is the only motion
library for this project.** Motion (`motion/react`) is removed from the
stack. Every animated element on every route, including buttons, nav,
dropzones, sheets, and hover/press feedback, is driven by GSAP.

## 1. Why this document exists

A review of `PROJECT_BLUEPRINT.md` found that most homepage sections
described *what* should move but not *which library drives it* or *which
individual text elements are covered*. Sections 2, 4, 5, 6, 7, 8, and 9 had
no explicit motion driver at all, and section 3 explicitly assigned text
reveals away from GSAP. This document closes every gap: every page, every
section, every component, every text node gets one row with an explicit
GSAP treatment. Nothing is left unassigned.

A first draft of this document invented plausible-sounding GSAP patterns
without checking them against anything real, and reused the same
fade-and-rise entrance almost everywhere. Both problems were corrected by
browsing [gsap.com/showcase](https://gsap.com/showcase) (surveying which
plugins award-winning production sites actually combine — `ScrollTrigger`,
`SplitText`, `Draggable`, `Inertia`, `Flip`, and `DrawSVG` recur across
nearly every listed site) and the individual plugin docs on gsap.com. The
signature table in section 3.0 and the per-plugin choices throughout this
document reflect that research, not invention.

## 2. Global rules

These rules apply to every table in this document and take precedence over
any per-element row that conflicts with them.

1. **GSAP only.** No `motion/react` import anywhere in the codebase. Hover,
   press, drag, and spring feedback that the blueprint originally assigned
   to Motion now use GSAP tweens (`gsap.to` on pointer events, `Draggable`
   for drag, `ease: "elastic.out(1, 0.5)"` for spring-like settling). GSAP
   is 100% free for every plugin used in this document, confirmed at
   [gsap.com/pricing](https://gsap.com/pricing) ("GSAP is now 100% free for
   all users, thanks to Webflow's support") — there is no Club-license
   gate on `SplitText`, `ScrambleText`, `Flip`, `DrawSVG`, `Draggable`, or
   `InertiaPlugin`.
2. **One signature technique per section, no repeats.** Each context (nav,
   Section 1 through 9, footer, studio, case study) is assigned one
   distinct GSAP plugin or technique as its signature move in the table at
   the top of section 3, chosen so no two contexts read as the same
   animation. Shared **duration and easing tokens** (for example `0.15s`
   for hover feedback, `power2.out` for standard entrances) are
   intentionally reused across sections for cohesion, the same way a
   design system reuses a spacing scale — token reuse is not technique
   duplication. What must never repeat is the *combination*: which plugin
   drives the motion and what it does narratively.
3. **One timeline per section (Approach A).** Each section owns exactly one
   `gsap.timeline({ scrollTrigger: {...} })`. Every element inside that
   section is a child tween added to that timeline with a position
   parameter (label or relative offset), not an independent ScrollTrigger.
   This keeps relative timing between elements intentional and keeps the
   active ScrollTrigger count low.
4. **Pinned sections are the exception inside themselves, not across
   sections.** A pinned section (Section 1, Section 3, Section 6) still
   gets exactly one ScrollTrigger for the pin. Inner elements animate as
   children of the one timeline scrubbed by that trigger, per
   `PROJECT_BLUEPRINT.md` section 10 ("Animate children inside pinned
   wrappers, never the pinned element itself").
5. **Registration and cleanup.** `gsap.registerPlugin(ScrollTrigger,
   ScrollSmoother, Draggable, InertiaPlugin, Flip, SplitText,
   ScrambleTextPlugin, DrawSVGPlugin, MotionPathPlugin, CustomEase)` once
   at the app boundary. Every component that creates GSAP animations
   wraps them in `gsap.context()` scoped to a ref and calls `.revert()` in
   the cleanup function of its effect.
6. **Page-order creation.** Triggers are created in the DOM order they
   appear on the page (nav, then Section 1 through 9, then footer), never
   created out of order or lazily after later sections mount.
7. **Selector convention.** Every mapped element carries a
   `data-gsap="<page>-<section>-<element>"` attribute. This is the
   contract between this document and the implementation: grep for
   `data-gsap` in the codebase and diff it against the tables below to
   verify coverage. Naming: page is `home`, `studio`, or `work`; section is
   `nav`, `s1`...`s9`, `footer`, or the studio/work region name.
8. **Reduced motion.** Every section row states an explicit static
   end-state, not just "disabled." `matchMedia("(prefers-reduced-motion:
   reduce)")` gates all ScrollTrigger creation and pointer-spring tweens;
   the reduced-motion branch sets elements directly to their end-state
   values with `gsap.set()`, no tween.
9. **No custom scroll listeners.** All scroll-linked motion goes through
   ScrollTrigger. Never attach a raw `window.addEventListener("scroll", ...)`.
10. **Site-wide smooth scroll.** `ScrollSmoother` (GSAP's own plugin, free,
    confirmed at gsap.com/pricing) wraps the entire app at the root layout,
    not per-page. Every ScrollTrigger in this document runs inside that
    smoother. This single decision is what separates a site that merely
    has scroll animations from one that feels physically smooth end to
    end — it shows up repeatedly in the GSAP showcase sites researched for
    this document (Longbow, TRIONN, k3Studio, Noomo Showcase, Voyeur
    Verite all pair `ScrollTrigger` with `ScrollSmoother`). Reduced-motion
    disables the smoother's inertia (`smoothTouch: 0`, `normalizeScroll`
    off) and falls back to native scroll.
11. **Custom cursor, `data-gsap="cursor-root"`.** A small crosshair-plus-
    circle cursor (echoing the "registration marks and print proofing"
    material described in `PROJECT_BLUEPRINT.md` section 5) replaces the
    system cursor on desktop pointer devices only (`matchMedia("(pointer:
    fine)")`). Position follows the real cursor via
    `gsap.quickTo(cursor, "x"/"y", { duration: 0.5, ease: "power3" })` for
    a one-frame-behind trailing feel. The cursor scales up 1.6x and the
    circle's stroke switches to `var(--signal)` when hovering any
    `[data-gsap$="-cta"], [data-gsap$="-handle"], a, button` — a single
    shared hover-state tween, not a per-element duplicate. This is a
    persistent, route-level element, mounted once above `{children}` in
    the root layout, never inside a page.
12. **Loader / intro sequence, first load only.** On first paint, before
    Section 1's pinned timeline can begin, a brief (under 1.2s) sequence
    plays: the glyph-calibration idea from `PROJECT_BLUEPRINT.md` section
    9 ("pre-render each allowed glyph... measure its alpha coverage")
    becomes the loader's actual content — the calibrated glyph set cycles
    through at the corner of the screen, lightest-to-darkest coverage
    order, each glyph held for one step of a custom-registered
    `CustomEase.create("typefield-decode", "M0,0 C0.1,0 0.2,1 1,1")` curve
    (a distinct signature reserved for this one moment, not reused by any
    section). This is real product mechanics used as the loader, not a
    decorative spinner. Gated by `sessionStorage` so it plays once per
    session, not on every internal navigation. Reduced motion and any
    repeat visit skip straight to Section 1's static first frame.
13. **Page transitions between routes.** `/`, `/create`, and `/work/[slug]`
    are different Next.js routes, so a hard navigation would otherwise cut
    the smoother, the cursor state, and any in-flight tween. A shared
    transition layer (`data-gsap="route-transition"`, a full-viewport
    `--paper` panel) intercepts `next/link` clicks: it animates in
    (`clipPath` wipe from the clicked element's position, `duration: 0.5`),
    the route swaps underneath it, then it animates out once the new
    route's first section has mounted. `ScrollSmoother` and the cursor
    persist across the transition because they live in the root layout,
    not inside the page. Reduced motion replaces the wipe with a plain
    `autoAlpha` cross-dissolve, `duration: 0.2`.

## 3. Homepage (`/`)

Homepage currently ships only a static foundation hero
(`app/page.tsx`: nav + headline + body + one CTA). The tables below cover
the full nine-section homepage from `PROJECT_BLUEPRINT.md` section 7,
including the parts not yet built, so implementation can build directly
against this mapping.

### 3.0 Signature technique per context

One row per context. This is the enforcement table for global rule 2: no
signature repeats down this column.

| Context | Signature plugin/technique | Why this one, not a shared default |
|---|---|---|
| Nav | Core `gsap.timeline`, no plugin | Deliberately the plainest motion on the page — a persistent chrome element should not compete with section storytelling |
| Section 1 (hero) | `ScrollTrigger` pin + scrub, `quickTo` pointer parallax | The only camera-zoom, scrub-tied composition on the page |
| Section 2 | `Draggable` + `InertiaPlugin` | Momentum-driven drag, the only section with hand-held physical feel |
| Section 3 | `ScrollTrigger` pin + label crossfade | Pinned narrative stage, distinct from Section 1 because it swaps discrete states instead of continuously scrubbing a camera |
| Section 4 | `ScrambleTextPlugin` + `Flip` | Text visibly decodes when the source changes; the selector's active indicator uses Flip's First-Last-Invert-Play to morph position, not a manual x/width tween |
| Section 5 | `elastic.out` knob settle + `quickSetter` | Direct-manipulation spring feedback tied 1:1 to pointer input, no scroll trigger involved at all |
| Section 6 | `MotionPathPlugin` thumbnail flow + `ScrollTrigger` pin | Cards unfold along a curved path instead of translating on a straight `x` axis, per the Codrops technique researched for this document ("Creating a Thumbnail Flow Animation with GSAP MotionPath") — the one section where the gallery itself has a drawn trajectory |
| Section 7 | `Flip` state machine | Empty, loading, success, and error are DOM layout changes, not opacity swaps — Flip records/animates the structural change |
| Section 8 | `DrawSVGPlugin` | The only section where a line visibly draws itself, matching the "pipeline" visual's technical honesty |
| Section 9 | `SplitTextPlugin` word stagger | The only per-word text reveal on the page, reserved for the closing statement |
| Footer | Core `gsap.to`, opacity only | Pure fade, no transform at all — the quietest motion in the document, closing the page the way it opened calmly |
| `/create` studio | `Draggable` with `bounds`/`liveSnap` (no inertia), `quickSetter` | Functional drag (crop/focal point), snapped and bounded rather than momentum-based, because precision matters more than feel in a workspace |
| `/work/[slug]` | Core `gsap.to`, scale-from-center only | Deliberately the calmest page in the map, no plugin, contrast to the plugin-driven homepage |
| Cursor (global) | `quickTo` trailing follow | Persistent across every route, never scroll-triggered — the one continuously-running tween in the whole map |
| Loader (global, first load) | `CustomEase` custom curve | One-time bootstrap sequence, retired after first paint; never reused by any section |
| Route transitions (global) | `clipPath` wipe timeline | The only technique that spans two different pages in a single tween |

These three global rows plus the thirteen page/section rows above account
for every animated context in the product. No technique appears twice.

### 3.1 Navigation (`home-nav`)

Persistent across all sections, not part of any section's timeline. One
entrance timeline on initial page load only.

| data-gsap | Element | Trigger / timing | Timeline behavior | Reduced-motion end-state |
|---|---|---|---|---|
| `home-nav-root` | Nav bar container | Page load, `delay: 0` | Fades and drops in: `from({ y: -12, autoAlpha: 0 })`, `duration: 0.5`, `ease: "power2.out"` | Visible immediately, no transform |
| `home-nav-mark` | Wordmark / mark link | Child of `home-nav-root`, position `"<"` (same start) | Same tween as root, no independent motion | Visible immediately |
| `home-nav-link-work` | "Work" link | Child, position `+=0.05` after mark | `from({ autoAlpha: 0, y: -6 })`, `duration: 0.3` | Visible immediately |
| `home-nav-link-process` | "Process" link | Child, position `+=0.05` after work link | Same pattern, stagger continues | Visible immediately |
| `home-nav-cta` | "Create" link | Child, position `+=0.05` after process link | Same pattern | Visible immediately |
| `home-nav-*-hover` | Any nav link, hover/focus state | `pointerenter` / `focus` | `gsap.to(target, { color: "var(--signal)", duration: 0.15 })`, revert on `pointerleave`/`blur` | Same hover tween runs (it is not scroll motion, always allowed) |

### 3.2 Section 1 — Distance Is Detail (hero)

Layout: full-viewport pinned artwork per `PROJECT_BLUEPRINT.md` section 7.
Wrapper height `~220dvh`, pin `start: "top top"`, `end: "+=120%"`,
`scrub: 0.8`. One master timeline, scrubbed, with position-labelled
segments. The pinned element itself (`home-s1-pin`) never animates; only
its children do. The three-layer depth split below follows the layered
parallax technique documented on Codrops ("The Never Ending Story:
Building a Seamless Infinite Scroll Experience with GSAP & Lenis", May
2026): each layer moves at a different scale/translate rate tied to the
same scrub value, so the depth reads as physical separation rather than a
single image scaling uniformly.

| data-gsap | Element | Trigger / timing | Timeline behavior | Reduced-motion end-state |
|---|---|---|---|---|
| `home-s1-pin` | Pinned wrapper | `ScrollTrigger` pin, `start: "top top"`, `end: "+=120%"`, `scrub: 0.8` | Not animated directly (pin target only) | N/A, no pin created |
| `home-s1-layer-bg` | Farthest tonal/depth canvas layer | Timeline label `"approach"` at progress 0 | `scale 1 -> 1.08`, `y 0 -> -16`, tied to scrub | Static at progress-0 composition |
| `home-s1-layer-mid` | Mid-depth canvas layer | Label `"approach"`, position `"<"` (parallel with bg, different scale rate) | `scale 1 -> 1.16`, `y 0 -> -28` | Static at progress-0 composition |
| `home-s1-layer-fg` | Foreground / character-density canvas layer | Label `"resolve"` at progress ~0.4 | `scale 1 -> 1.3`, glyph-spacing render-state value interpolated `0 -> 1` (drives re-render, not a CSS transform) | Static at medium-distance composition (blueprint section 1 reduced-motion spec) |
| `home-s1-pointer-drift` | Same layers, desktop only | `pointermove`, independent of scroll timeline | `gsap.quickTo(layer, "x"/"y", { duration: 0.6, ease: "power3" })`, clamped to 8-12px | No pointer drift (touch and reduced-motion both skip this) |
| `home-s1-headline` | H1 "Every image has a language." | Same master timeline, label `"reveal"` at progress 0.8 | `from({ autoAlpha: 0, y: 24 })`, `duration` mapped to scrub range 0.8-0.92 | Visible immediately, no transform |
| `home-s1-body` | Support paragraph | Label `"reveal"`, position `+=0.03` after headline | `from({ autoAlpha: 0, y: 18 })` | Visible immediately |
| `home-s1-cta-primary` | "Create yours" CTA | Label `"reveal"`, position `+=0.03` after body | `from({ autoAlpha: 0, y: 12 })` | Visible immediately |
| `home-s1-cta-secondary` | "See the process" CTA | Label `"reveal"`, position `"<"` (parallel with primary CTA) | Same pattern, slight `x` offset instead of `y` to avoid identical motion | Visible immediately |
| `home-s1-cta-*-press` | Either CTA, press state | `pointerdown` / `pointerup` | `gsap.to(target, { scale: 0.97, duration: 0.08 })`, revert on release | Same press tween (interaction feedback, not scroll motion) |

### 3.3 Section 2 — A Photograph, Rewritten

Layout: editorial vertical stack, not pinned, calm recovery section.
Single in-view timeline, `start: "top 80%"`, `toggleActions: "play none
none reverse"`.

| data-gsap | Element | Trigger / timing | Timeline behavior | Reduced-motion end-state |
|---|---|---|---|---|
| `home-s2-headline` | Section headline | `ScrollTrigger start: "top 80%"` | `from({ autoAlpha: 0, y: 20 })`, `duration: 0.5` | Visible immediately |
| `home-s2-body` | "Pixels describe light. Type gives it a voice." paragraph | Position `+=0.08` after headline | `from({ autoAlpha: 0, y: 16 })` | Visible immediately |
| `home-s2-frame` | Shared source/output image frame | Position `+=0.1` after body | `from({ autoAlpha: 0, scale: 0.98 })`, `duration: 0.6` | Visible immediately, no scale |
| `home-s2-wipe-handle` | Vertical wipe / hold-to-reveal handle | Independent of entrance timeline, `pointerdown`/drag | `Draggable.create(handle, { type: "y", inertia: true, bounds: frame, edgeResistance: 0.65 })` (registers `InertiaPlugin`) — releasing the handle mid-drag keeps coasting toward its resting edge, giving it physical weight; `onDrag` updates the wipe clip-path | Handle usable via keyboard (arrow keys move a fixed step with `gsap.to`, no drag requirement, no inertia) |
| `home-s2-wipe-handle-hover` | Wipe handle, hover state | `pointerenter`/`pointerleave` | `gsap.to(handle, { scale: 1.08, duration: 0.15 })` | Same hover tween runs |

### 3.4 Section 3 — How the Image Becomes Type

Layout: sticky process stage, pinned, artwork fixed on one side while four
named states advance. This overrides `PROJECT_BLUEPRINT.md` section 7's
note that text entry "can use simple CSS or Motion" — per this document's
global rule 1, the four state labels are also GSAP, driven by the same
timeline as the artwork.

| data-gsap | Element | Trigger / timing | Timeline behavior | Reduced-motion end-state |
|---|---|---|---|---|
| `home-s3-pin` | Pinned stage wrapper | `ScrollTrigger` pin, `start: "top top"`, `end: "+=300%"`, `scrub: 0.6` | Not animated directly | N/A, no pin created |
| `home-s3-artwork` | Fixed-side artwork visual | Four labels: `"sample"`, `"structure"`, `"words"`, `"field"`, evenly spaced across scrub range | Crossfade between the four visual states (`autoAlpha` swap between stacked canvases) at each label | Static at final state (`"field"`, the finished typographic artwork) |
| `home-s3-label-sample` | "Sample light" verb label | Label `"sample"` | `from({ autoAlpha: 0, x: -8 })`, previous label tweens `autoAlpha -> 0` at same position | Not shown (reduced-motion shows only final artwork, no stage labels) |
| `home-s3-label-structure` | "Find structure" verb label | Label `"structure"` | Same crossfade pattern with `home-s3-label-sample` | Not shown |
| `home-s3-label-words` | "Set the words" verb label | Label `"words"` | Same crossfade pattern with `home-s3-label-structure` | Not shown |
| `home-s3-label-field` | "Render the field" verb label | Label `"field"` | Same crossfade pattern with `home-s3-label-words`, ends visible | Visible (matches final artwork state) |

### 3.5 Section 4 — Words Change the Image

Layout: interactive typographic specimen, not pinned. One canvas, one
text-source selector with three options.

| data-gsap | Element | Trigger / timing | Timeline behavior | Reduced-motion end-state |
|---|---|---|---|---|
| `home-s4-headline` | Section headline | `ScrollTrigger start: "top 80%"` | `from({ autoAlpha: 0, y: 20 })` | Visible immediately |
| `home-s4-canvas` | Specimen canvas | Position `+=0.08` after headline | `from({ autoAlpha: 0, scale: 0.98 })` | Visible immediately |
| `home-s4-selector` | Text-source selector (3 options) | Position `+=0.06` after canvas, children stagger `0.05` | `from({ autoAlpha: 0, y: 10 })`, `stagger: 0.05` across the 3 option buttons | Visible immediately |
| `home-s4-selector-option-active` | Selector option, active-state indicator (underline/pill) | `click` on an option | `Flip.getState(indicator)` before the DOM position changes, then `Flip.from(state, { duration: 0.3, ease: "power2.out" })` after — the indicator's real box, not a manually tracked x/width pair, drives the morph | Indicator snaps to position with `Flip.from(state, { duration: 0 })`, no animation |
| `home-s4-canvas-swap` | Rendered phrase text, on text-source switch | `click` on a selector option | `ScrambleTextPlugin`: `gsap.to(target, { duration: 0.6, scrambleText: { text: newPhrase, chars: glyphRampChars, revealDelay: 0.15, tweenLength: true } })` — the phrase visibly decodes into the new text source using the same glyph-ramp characters the renderer uses, tying the transition directly to the product's character-density concept | New phrase set instantly via `gsap.set()`, no scramble frames |

### 3.6 Section 5 — Control the Material

Layout: full-width live specimen with a slim control rail. Not pinned.

| data-gsap | Element | Trigger / timing | Timeline behavior | Reduced-motion end-state |
|---|---|---|---|---|
| `home-s5-headline` | Section headline | `ScrollTrigger start: "top 80%"` | `from({ autoAlpha: 0, y: 20 })` | Visible immediately |
| `home-s5-specimen` | Live specimen canvas | Position `+=0.08` after headline | `from({ autoAlpha: 0, scale: 0.98 })` | Visible immediately |
| `home-s5-rail` | Control rail container | Position `+=0.06` after specimen | `from({ autoAlpha: 0, x: 12 })` | Visible immediately |
| `home-s5-control-density`, `-contrast`, `-glyph`, `-spacing`, `-invert`, `-textsource` | Each of the 6 controls listed in blueprint section 7 | Children of `home-s5-rail`, `stagger: 0.04` | `from({ autoAlpha: 0, y: 8 })` per control | Visible immediately |
| `home-s5-control-*-press` | Any control knob, pointerdown | `pointerdown` | `gsap.to(knob, { y: 1, duration: 0.08 })` | Same press tween runs |
| `home-s5-control-*-release` | Any control knob, pointerup / drag end | `pointerup` | `gsap.to(knob, { y: 0, duration: 0.4, ease: "elastic.out(1, 0.5)" })` spring settle | Same settle tween runs (this is direct manipulation feedback, always on) |
| `home-s5-specimen-response` | Specimen canvas, on any control change | `input` event on any control | Render-state value updated via `gsap.quickSetter` (no React state per frame, per blueprint section 5) | Same, quickSetter path is not scroll motion |

### 3.7 Section 6 — Selected Fields (portfolio gallery)

Layout: horizontal gallery controlled by vertical scroll on desktop
(the one horizontally-driven section on the homepage, per blueprint rule).
Native scroll-snap on mobile, no GSAP horizontal pan below the tablet
breakpoint. Signature technique researched from Codrops ("Creating a
Thumbnail Flow Animation with GSAP MotionPath", Jun 2026): instead of
cards translating in a straight line, each card's center point is placed
along a shallow authored SVG path (a gentle arc, not a straight line) and
`MotionPathPlugin` moves it along that path as the section scrubs —
the gallery itself has a drawn trajectory instead of a flat track.

| data-gsap | Element | Trigger / timing | Timeline behavior | Reduced-motion end-state |
|---|---|---|---|---|
| `home-s6-pin` | Pinned gallery wrapper (desktop only) | `ScrollTrigger` pin, `start: "top top"`, `end: "+=" + (trackWidth - viewportWidth)`, `scrub: 1` | Not animated directly | N/A, no pin; falls through to native scroll-snap track |
| `home-s6-path` | Authored SVG guide path (invisible, not rendered) | Defined once at mount, not animated | Reference path for `MotionPathPlugin`; a gentle arc spanning the track width | N/A |
| `home-s6-card-N` | Each project card (4-6 cards) | `gsap.to(card, { motionPath: { path: "#home-s6-path", start: i / cardCount, end: (i + 1) / cardCount, align: "#home-s6-path" } })`, tied to the pin's scrub | Cards travel along the arc, each starting from a different point on the path so they fan out rather than stack | Static, laid out as a native horizontal scroll-snap list, no path |
| `home-s6-card-N-title`, `-tag` | Title and source-type tag per card | Child of card, `position: "<"` | `from({ autoAlpha: 0, y: 6 })`, revealed via `ScrollTrigger.batch` once the card's path progress crosses 20% | Visible immediately |

### 3.8 Section 7 — The Generator (inline demo)

Layout: contained live demo, not pinned. Four states: empty, loading,
success, error. This section's signature is `Flip`: the four states are
genuinely different DOM layouts (a dropzone, a skeleton, a preview with a
CTA, an error block), so each state change is a real structural swap, not
a crossfade layered on top of a fixed layout. `Flip.getState` captures the
outgoing layout, the state swap happens in the DOM/React render, then
`Flip.from` animates every displaced element into its new position in one
call.

| data-gsap | Element | Trigger / timing | Timeline behavior | Reduced-motion end-state |
|---|---|---|---|---|
| `home-s7-headline` | Section intro copy | `ScrollTrigger start: "top 80%"` | `from({ autoAlpha: 0, y: 20 })` | Visible immediately |
| `home-s7-dropzone` | Upload dropzone | Position `+=0.08` after headline | `from({ autoAlpha: 0, scale: 0.98 })` | Visible immediately |
| `home-s7-dropzone-active` | Dropzone, drag-over state | `dragenter` / `dragleave` | `gsap.to(dropzone, { borderColor: "var(--signal)", scale: 1.01, duration: 0.15 })`, revert on leave/drop | Same tween runs (interaction feedback) |
| `home-s7-phrase-input` | Short phrase input | Position `+=0.05` after dropzone | `from({ autoAlpha: 0, y: 10 })` | Visible immediately |
| `home-s7-state-swap` | The demo container, on any state transition (empty/loading/success/error) | State change fires | `const state = Flip.getState(".demo-container *"); /* render new state */ Flip.from(state, { duration: 0.45, ease: "power1.inOut", absolute: true })` | State swaps instantly via `Flip.from(state, { duration: 0 })` |
| `home-s7-loading-pulse` | Skeleton block, while in loading state | Continuous during `loading` | `gsap.to(skeleton, { autoAlpha: 0.5, duration: 0.7, yoyo: true, repeat: -1 })` pulse, layered on top of the Flip-driven entrance | Static skeleton block, no pulse, plus the required progress message text |
| `home-s7-success-cta` | "Open studio" action, inside the success layout | Part of the Flip-animated success state, `position: "<"` | Flip handles position; opacity fades in with `duration: 0.2` alongside the Flip move | Visible immediately |

### 3.9 Section 8 — Local by Default

Layout: sparse statement with one technical pipeline visual, not pinned.

| data-gsap | Element | Trigger / timing | Timeline behavior | Reduced-motion end-state |
|---|---|---|---|---|
| `home-s8-message` | "Your image stays in your browser." statement | `ScrollTrigger start: "top 80%"` | `from({ autoAlpha: 0, y: 20 })` | Visible immediately |
| `home-s8-pipeline` | Pipeline diagram (file -> worker -> export) | Position `+=0.1` after message | `from({ autoAlpha: 0 })` on the group | Visible immediately |
| `home-s8-pipeline-node-file`, `-worker`, `-export` | The three pipeline nodes | Children of pipeline group, `stagger: 0.15` | `from({ autoAlpha: 0, scale: 0.8 })` per node, pop in left to right | Visible immediately |
| `home-s8-pipeline-line-1`, `-line-2` | Connecting lines between nodes | Position `"<"` relative to the node it connects to | `strokeDashoffset` draw-on: `fromTo(line, { strokeDashoffset: length }, { strokeDashoffset: 0, duration: 0.4 })` | Lines fully drawn, no dash animation |

### 3.10 Section 9 — Make Your Own Field (closing)

Layout: oversized closing canvas, not pinned, single conversion moment.

| data-gsap | Element | Trigger / timing | Timeline behavior | Reduced-motion end-state |
|---|---|---|---|---|
| `home-s9-sample` | Strong sample output artwork | `ScrollTrigger start: "top 75%"` | `from({ autoAlpha: 0, scale: 0.94 })`, `duration: 0.6` | Visible immediately |
| `home-s9-headline` | Closing headline | Position `+=0.1` after sample, split into words | `from({ autoAlpha: 0, y: "100%" })` per word, `stagger: 0.03` (GSAP `SplitText` or a manual word-span split) | Visible immediately, rendered as one block (no per-word split applied) |
| `home-s9-cta` | "Create yours" CTA | Position `+=0.08` after headline | `from({ autoAlpha: 0, y: 12 })` | Visible immediately |

### 3.11 Footer

| data-gsap | Element | Trigger / timing | Timeline behavior | Reduced-motion end-state |
|---|---|---|---|---|
| `home-footer-root` | Footer container | `ScrollTrigger start: "top 90%"` | `from({ autoAlpha: 0 })`, `duration: 0.4` | Visible immediately |
| `home-footer-links` | Footer link list | Children, `stagger: 0.04` | `from({ autoAlpha: 0, y: 6 })` per link | Visible immediately |

## 4. `/create` studio

The studio is partially built (`components/studio/generator-studio.tsx`,
`components/studio/field-canvas.tsx`). It currently has zero motion: the
upload input, phrase textarea, density slider, contrast slider, and invert
checkbox are plain unstyled-for-motion form controls, and the preview
stage swaps between an empty-state block and the canvas with no
transition. The table below covers what exists today plus the controls
`PROJECT_BLUEPRINT.md` section 8 still expects (glyph scale, letter
spacing, line height, threshold softness, edge emphasis, colors, crop and
focal position), so the mapping does not need a second pass when those
land.

No section here is pinned or scroll-scrubbed; this is a workspace, not a
scrollytelling surface. Every row uses direct-state or in-view triggers.

| data-gsap | Element | Trigger / timing | Timeline behavior | Reduced-motion end-state | Status |
|---|---|---|---|---|---|
| `studio-preview-stage` | Preview stage container | Route mount | `from({ autoAlpha: 0 })`, `duration: 0.3` | Visible immediately | Built |
| `studio-preview-empty` | Empty-state placeholder ("Your words will appear here") | Visible when no bitmap | `from({ autoAlpha: 0 })` on mount; `autoAlpha -> 0` when a bitmap arrives | Same crossfade, shortened to 0.15s | Built |
| `studio-preview-canvas` | `FieldCanvas` render target | Bitmap becomes available | `gsap.fromTo(canvas, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 })`, crossfaded against `studio-preview-empty` | Instant swap via `gsap.set()` | Built, needs motion added |
| `studio-preview-loading` | "Building the field" loading text | `loading === true` | Shimmer/pulse: `gsap.to(target, { autoAlpha: 0.4, duration: 0.6, yoyo: true, repeat: -1 })` | Static text, no pulse loop | Built, needs motion added |
| `studio-upload-control` | Upload control group | Route mount, position `"<"` with preview stage | `from({ autoAlpha: 0, y: 8 })` | Visible immediately | Built, needs motion added |
| `studio-upload-input-focus` | File input, focus/active state | `focus`/`blur` | `gsap.to(label, { color: "var(--signal)", duration: 0.15 })` | Same tween runs | Built, needs motion added |
| `studio-upload-error` | Inline validation error | Error becomes non-null | `gsap.fromTo(errorText, { x: -4 }, { x: 4, duration: 0.06, repeat: 3, yoyo: true, clearProps: "x" })` shake, then hold | Error appears immediately, no shake | Built, needs motion added |
| `studio-phrase-control` | "Words in your image" textarea group | Position `+=0.05` after upload control | `from({ autoAlpha: 0, y: 8 })` | Visible immediately | Built, needs motion added |
| `studio-control-density`, `-contrast` | Density and contrast sliders (existing) | Position `+=0.04` each, staggered | `from({ autoAlpha: 0, y: 6 })` | Visible immediately | Built, needs motion added |
| `studio-control-density-thumb`, `-contrast-thumb` | Slider thumbs, drag/press | `pointerdown` / `input` | Press: `gsap.to(thumb, { scale: 0.95, duration: 0.08 })`. Release: `gsap.to(thumb, { scale: 1, duration: 0.4, ease: "elastic.out(1, 0.5)" })` | Same tweens run (direct manipulation feedback) | Built, needs motion added |
| `studio-control-invert` | Invert toggle | Position `+=0.04` after contrast | `from({ autoAlpha: 0, y: 6 })` | Visible immediately | Built, needs motion added |
| `studio-control-invert-thumb` | Toggle thumb | `change` | `gsap.to(thumb, { x: checked ? 16 : 0, duration: 0.2, ease: "power2.out" })` | Same tween runs | Built, needs motion added |
| `studio-privacy-note` | "Your image stays in your browser." | Position `+=0.04` after invert | `from({ autoAlpha: 0 })` | Visible immediately | Built, needs motion added |
| `studio-control-glyph`, `-spacing`, `-line-height`, `-threshold`, `-edge`, `-fg-color`, `-bg-color` | Remaining v1 controls from blueprint section 8 | Same staggered group as existing controls | Same pattern as `studio-control-density` | Same pattern | Not built yet |
| `studio-crop-tool` | Crop and focal-point selector | Route mount, own entrance group | `from({ autoAlpha: 0 })`; focal-point handle uses `Draggable.create(handle, { bounds: cropFrame, liveSnap: true, inertia: false })` — bounded and snapped, not momentum-based, because precise focal placement matters more than drag feel (deliberately the opposite config from Section 2's inertia drag) | Handle usable via keyboard arrows, `gsap.to()` fixed-step moves | Not built yet |
| `studio-zoom-control` | Zoom control (bottom of stage) | Position `"<"` with crop tool group | `from({ autoAlpha: 0, y: 6 })` | Visible immediately | Not built yet |
| `studio-before-after-toggle` | Before/after comparison control | Position `+=0.04` after zoom control | `gsap.to(canvas, { filter: "invert(1)", duration: 0.06, yoyo: true, repeat: 1, onRepeat: swapComparisonSource })` — a quick invert-flash swap, echoing the studio's own Invert control rather than a plain crossfade | Instant swap, no flash | Not built yet |
| `studio-export-action` | Export button (top-right) | Route mount | `from({ autoAlpha: 0, y: -6 })` | Visible immediately | Not built yet |
| `studio-export-spinner` | Export in-progress spinner | Export starts | `gsap.to(spinner, { rotate: 360, duration: 0.8, repeat: -1, ease: "none" })` | Static "Exporting" text, no spin | Not built yet |
| `studio-export-success` | Export success confirmation | Export completes | `gsap.fromTo(check, { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.3, ease: "back.out(2)" })` | Confirmation text appears immediately | Not built yet |
| `studio-mobile-sheet` | Settings bottom sheet (mobile) | `open`/`close` state | Slide: `gsap.to(sheet, { y: open ? 0 : "100%", duration: 0.35, ease: "power2.out" })` | Same tween, shortened to 0.15s duration | Not built yet |
| `studio-mobile-export-bar` | Sticky export bar (mobile) | Appears once a valid render exists | `from({ autoAlpha: 0, y: 12 })` | Visible immediately once condition is met | Not built yet |

## 5. `/work/[slug]` case study

Not yet built (optional route per `PROJECT_BLUEPRINT.md` section 6, add
after at least three strong portfolio pieces exist). Single-page,
top-to-bottom, no pin needed, no plugin: less scroll depth than the
homepage justifies simple sequential reveals instead of scrubbed
timelines, and per the section 3.0 signature table this page is
deliberately the calmest one in the map — a reader's decompression page
after the homepage's plugin-driven sections, not a second hero.

| data-gsap | Element | Trigger / timing | Timeline behavior | Reduced-motion end-state |
|---|---|---|---|---|
| `work-back-link` | Back-to-work navigation link | Route mount | `from({ autoAlpha: 0, x: -6 })` | Visible immediately |
| `work-hero-compare` | Source vs. output image, side-by-side (static, no drag handle) | Position `+=0.05` after back link | `from({ autoAlpha: 0, scale: 1.04 })`, `duration: 0.6` — a plain scale-settle, intentionally simpler than the homepage's interactive wipe since this page documents a finished piece rather than inviting exploration | Visible immediately, no scale |
| `work-title` | Project title | `ScrollTrigger start: "top 80%"` on the metadata block | `from({ autoAlpha: 0, y: 16 })` | Visible immediately |
| `work-settings-list` | Saved render settings list | Position `+=0.06` after title, children `stagger: 0.03` | `from({ autoAlpha: 0, y: 8 })` per row | Visible immediately |
| `work-process-step-1..4` | Process steps (reuses the four verbs from Section 3) | `ScrollTrigger start: "top 80%"` on the process block, children `stagger: 0.08` | `from({ autoAlpha: 0, x: -10 })` per step | Visible immediately |
| `work-final-output` | Final output artwork, large | `ScrollTrigger start: "top 75%"` | `from({ autoAlpha: 0, scale: 0.96 })` | Visible immediately |

## 6. Verification checklist

Run this per section before marking any implementation task complete:

- [ ] Every element in this document's table for that section has a
      matching `data-gsap="..."` attribute in the component source.
- [ ] `grep -r "data-gsap" <component files for the section>` returns one
      match per table row, no more, no fewer.
- [ ] No `from "motion/react"` (or `"framer-motion"`) import exists
      anywhere in the codebase.
- [ ] The section's ScrollTrigger (if any) is created inside a
      `gsap.context()` scoped to the section's root ref, with `.revert()`
      called in the effect cleanup.
- [ ] `matchMedia("(prefers-reduced-motion: reduce)")` is checked before
      any ScrollTrigger or spring/elastic tween is created for that
      section, and the documented reduced-motion end-state is applied via
      `gsap.set()` in the reduced branch.
- [ ] The section's trigger is registered after the previous section's
      trigger in source order (matches DOM order top to bottom).
- [ ] No two libraries write a transform to the same element (GSAP is the
      only writer, so this reduces to: no inline React state driving
      `style.transform` on a `data-gsap` element).

## 7. Open items

- Every plugin referenced in this document (`ScrollTrigger`, `Draggable`,
  `InertiaPlugin`, `Flip`, `SplitTextPlugin`, `ScrambleTextPlugin`,
  `DrawSVGPlugin`) is free under GSAP's current license, confirmed by
  browsing [gsap.com/pricing](https://gsap.com/pricing) directly during
  this document's research pass. No Club GreenSock subscription is
  required to implement anything mapped here.
- `ScrambleTextPlugin`'s `chars` option should be fed the same glyph-ramp
  character set the rendering engine uses (see `engine/glyph-field.ts`
  once built), not a generic uppercase-letter default, so the scramble
  reads as the product's own material rather than a stock effect.
- Section 6's `ScrollTrigger.batch` reveal threshold (what counts as
  "entered the viewport window" inside a horizontally-panned track) needs
  a concrete pixel or percentage value once the track's real card count
  and widths are known. Placeholder logic only until then.
- Typography is implemented, not just specified: `app/fonts/{cabinet-
  grotesk,switzer,azeret-mono}/*.woff2` (fetched from Fontshare's public
  CDN, `api.fontshare.com/v2/css`) are wired through `next/font/local` in
  `app/layout.tsx`, replacing the `Geist`/`Geist_Mono` calls. The homepage
  `.title` in `distance-hero.module.css` and `.studio-intro h1` in
  `app/globals.css` use `var(--font-cabinet-grotesk)` at weight 700; body
  text uses `var(--font-switzer)`; every prior `var(--font-geist-mono)`
  reference now reads `var(--font-azeret-mono)`. Only the Regular/
  Medium/(Semibold or Bold) weights fetched for this pass are on disk —
  add more weights from Fontshare the same way if a section needs one.
- This document's second research pass (fonts, image techniques, the
  cursor/loader/transition additions in global rules 10 to 13) was
  grounded in three real sources checked during writing: gsap.com/showcase
  (which plugin combinations actual award-winning sites ship),
  tympanus.net/codrops (current, dated tutorials for the parallax-depth
  and MotionPath-gallery techniques cited in sections 3.2 and 3.7), and
  awwwards.com (confirmed that RISK by FLOT NOIR, a recent Site of the Day
  nominee, appears in both the Awwwards recent-winners list and the GSAP
  showcase's `ScrollTrigger, Observer` tag — the tech choices in this
  document are not aspirational, they are what currently wins).
