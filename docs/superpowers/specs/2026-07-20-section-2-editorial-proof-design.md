# Section 2 Editorial Proof Design

Date: 2026-07-20

Status: Approved design direction. Ready for implementation planning after user
review of this written specification.

Task ID: `CODEX-HOME-S2-DESIGN-02`

## 1. Objective

Build Homepage Section 2, “A Photograph, Rewritten,” as an editorial proof
sheet that lets a visitor compare one source photograph with its typographic
field. The section must explain TYPEFIELD's creative premise in one glance,
continue the visual story established by Section 1, and remain useful without
GSAP or animation.

The award-caliber goal is pursued through a clear creative point of view,
excellent image art direction, intentional pacing, accessible interaction, and
measured performance. No implementation can guarantee an Awwwards result.

## 2. Design Read and Dials

Reading this as: a creative developer portfolio for design-conscious clients
and jurors, with an editorial kinetic-type language, leaning toward native CSS,
real image assets, and GSAP used only where motion communicates state.

- `DESIGN_VARIANCE: 9` for the page.
- `MOTION_INTENSITY: 8` for the page, deliberately reduced to `5` inside this
  section so it acts as a calm recovery after the hero.
- `VISUAL_DENSITY: 3`.
- Design foundation: custom editorial system built from the existing CSS
  tokens, Cabinet Grotesk, Switzer, and Azeret Mono.
- Page theme: the existing light paper theme. Section 2 does not introduce a
  theme inversion.
- Accent: the existing signal red only.

## 3. Sources of Truth

- `PROJECT_BLUEPRINT.md`, Section 2.
- `docs/superpowers/specs/2026-07-19-gsap-motion-mapping-design.md`, Section
  3.3.
- `docs/superpowers/specs/2026-07-20-codex-claude-parallel-work-protocol-design.md`,
  Codex task `CODEX-HOME-S2-STATIC-01`.
- `lib/hero-artwork.ts` for the approved immutable source and output assets.
- [TasteSkill documentation](https://www.tasteskill.dev/docs) for section
  rhythm, real-image use, theme consistency, and anti-slop checks.
- [GSAP Draggable documentation](https://gsap.com/docs/v3/Plugins/Draggable/)
  for the future bounded horizontal drag enhancement.
- [GSAP InertiaPlugin documentation](https://gsap.com/docs/v3/Plugins/InertiaPlugin/)
  for the future momentum enhancement.

## 4. Approaches Considered

### A. Editorial Proof Sheet, selected

One large 3:2 comparison frame sits beneath a vertically stacked headline and
body. A signal-red vertical divider moves horizontally across the image. The
frame reuses the approved Section 1 source and output, turning Section 2 into a
reveal of how the hero was made.

This approach is selected because it has a unique narrative relationship to
the hero, keeps the section calm, and makes the product claim directly
testable.

### B. Hold-to-Reveal Exposure, rejected

Pressing the frame would temporarily reveal the source photograph. This is
visually minimal but hides comparison state, is less discoverable, and creates
an avoidable keyboard and touch equivalence problem.

### C. Static Diptych, rejected

Source and output would sit beside one another. This has the strongest no-JS
behavior but becomes a conventional image-and-text portfolio row, weakens the
physical comparison, and adds little that a screenshot could not show.

## 5. Narrative Relationship to Section 1

Section 1 presents the finished typographic architecture as an atmospheric,
abstract hero. Section 2 reveals the source photograph behind that exact field.
The visitor therefore experiences this sequence:

1. encounter an image made of language;
2. read the product premise;
3. move the comparison boundary;
4. confirm that the field and photograph share the same light and structure.

No unrelated stock image or second visual style is introduced. The approved
source and output are reused from these immutable assets:

```text
/artworks/hero/typefield-architecture-source.webp
/artworks/hero/typefield-architecture-composite.webp
```

Reusing these files avoids duplicate image bytes and keeps the hero and proof
sheet visually synchronized.

## 6. Visible Copy

Section heading, rendered as the only `h2` in the section:

```text
Pixels describe light. Type gives it a voice.
```

Body copy, 12 words:

```text
One photograph, sampled for light and rebuilt as a field of words.
```

Comparison captions:

```text
SOURCE PHOTOGRAPH
TYPOGRAPHIC FIELD
```

Native control label:

```text
Reveal the source photograph
```

Initial accessible value text:

```text
50% source photograph, 50% typographic field
```

No eyebrow, step number, decorative caption, or extra CTA is added.

## 7. Composition

### Desktop, 1024px and above

- Section `id` is `process`, preserving the Section 1 secondary CTA target.
- The section remains in the existing paper theme and begins with at least
  `clamp(8rem, 14vw, 13rem)` of top breathing room.
- Copy is a vertical stack, never a split header.
- The heading uses Cabinet Grotesk at `clamp(4rem, 8vw, 7.75rem)`, maximum
  `10ch`, weight 700, and the existing tight display rhythm.
- Body copy sits directly below at a maximum `38ch`.
- The comparison frame follows after `clamp(3rem, 6vw, 6rem)`.
- Frame width is `min(calc(100% - 40px), 1440px)` and its aspect ratio is
  exactly `3 / 2`, matching the 2400x1600 assets.
- The frame is sharp-edged. Controls may remain circular or pill-shaped under
  the existing project rule that artwork is sharp while interactive controls
  use the control radius.
- A caption rail below the image places `SOURCE PHOTOGRAPH` at the left edge
  and `TYPOGRAPHIC FIELD` at the right edge in Azeret Mono.
- The section is not pinned and does not occupy more scroll distance than its
  content requires.

### Tablet, 768px to 1023px

- The vertical stack is preserved.
- Heading size is reduced without changing copy or line order.
- Frame stays 3:2 and full-width inside 20px page gutters.
- The handle remains at least 44x44 CSS pixels.
- No tablet-only overlay or floating paragraph is introduced.

### Mobile, below 768px

- Layout collapses to one strict column with 16px gutters.
- Top spacing is reduced to `clamp(6rem, 24vw, 8rem)`.
- Heading uses `clamp(3.25rem, 15vw, 5rem)` and remains readable without an
  editorial orphan shorter than three characters.
- The frame remains 3:2. It does not become two cards or a carousel.
- Comparison captions remain outside the image and may wrap to two lines.
- The native range target spans the complete frame width and retains a minimum
  48px touch target.
- Horizontal dragging must continue to allow native vertical page scrolling.

## 8. Comparison Visual Model

The typographic field is the base image. The source photograph is aligned above
it and clipped from the right according to `--comparison-position`.

- `0%`: full typographic field.
- `50%`: source on the left, typographic field on the right.
- `100%`: full source photograph.

The initial server-rendered value is `50%`, ensuring both states are visible
before hydration.

The divider is a one-pixel signal-red vertical line positioned at the same CSS
custom property. Its semantic handle is a 44px control centered on the line.
The control uses two restrained grip marks and no word pill over the image.

The source and output use identical `object-fit`, `object-position`, dimensions,
and frame geometry. Any mismatch is a release blocker.

## 9. Accessible Interaction Foundation

The semantic input is a native range control:

```text
type="range"
min="0"
max="100"
step="1"
defaultValue="50"
aria-label="Reveal the source photograph"
aria-valuetext="50% source photograph, 50% typographic field"
```

The input covers the frame as the pointer and keyboard interaction surface. Its
native thumb is visually replaced by the designed handle, but the input remains
focusable and retains native arrow, Page Up, Page Down, Home, and End behavior.

Continuous updates must not use React state. A small client leaf handles the
native `input` event and directly updates:

1. `--comparison-position` on the frame;
2. `aria-valuetext` on the input.

This avoids a React render for every pointer movement. The value is clamped to
`0..100` before either property is updated.

The figure owns one visually hidden description rather than exposing two noisy,
duplicate image alternatives:

```text
The comparison shows a solitary figure beside civic architecture. The left
side is the source photograph and the right side is reconstructed from words.
```

Both Next.js images therefore use empty `alt` attributes inside the described
figure group.

Visible focus uses the signal color and remains distinguishable from the red
divider through an outer paper gap plus an ink outline.

## 10. No-JavaScript and Failure Behavior

- The server renders a coherent 50/50 comparison before hydration.
- If hydration fails, both visual states and both captions remain visible. The
  control may remain at its initial value, but the product premise is not lost.
- If either local image fails, the paper frame, visible captions, heading, body,
  and hidden comparison description remain. Missing local assets fail tests and
  block release.
- A future GSAP loading or registration failure must leave the native range
  behavior untouched.
- No loading spinner, fake skeleton, or runtime image-processing fallback is
  introduced for immutable local assets.

## 11. Reduced Motion

Reduced motion does not remove the comparison because the comparison is a user
controlled state, not an automatic animation.

Under `prefers-reduced-motion: reduce`:

- entrance reveals are skipped;
- inertia and momentum are disabled;
- the divider tracks the native input immediately;
- both images, captions, focus state, and keyboard interaction remain.

## 12. GSAP Enhancement Contract

The first implementation round builds the accessible native comparison and
stable hooks. GSAP enhancement is a later, separately reviewed task.

The required hooks are:

```text
home-s2-headline
home-s2-body
home-s2-frame
home-s2-wipe-handle
```

Future entrance behavior:

- one in-view timeline;
- `ScrollTrigger` start at `top 80%`;
- headline, body, then frame reveal in that order;
- only `transform` and `opacity` animate;
- the section is never pinned.

Future comparison enhancement:

- `Draggable` uses `type: "x"`, not `type: "y"`;
- bounds are the comparison frame;
- `onDrag` synchronizes the CSS custom property and native range value;
- horizontal dragging preserves native vertical touch scrolling;
- InertiaPlugin is allowed only for non-reduced-motion pointer input;
- inertia settles within a restrained duration and never overshoots the frame;
- native keyboard behavior remains the source of truth;
- every Draggable instance and tween is killed during client-leaf cleanup.

The older motion map's `type: "y"` is a contradiction: a vertical divider that
moves across left and right image states travels on the horizontal `x` axis. The
motion map must be corrected in the later GSAP task, not silently followed.

## 13. Component Architecture

```text
components/home/sections/photo-rewritten/
  photo-rewritten.tsx
  photo-rewritten.test.tsx
  comparison-frame.tsx
  comparison-frame.test.tsx
  photo-rewritten.module.css
lib/
  section-two-artwork.ts
  section-two-artwork.test.ts
```

Responsibilities:

- `photo-rewritten.tsx`: server component that owns section semantics, copy,
  heading, figure description, captions, and composition.
- `comparison-frame.tsx`: the only client leaf; owns the native range input,
  direct CSS-property synchronization, and accessible value text.
- `photo-rewritten.module.css`: all Section 2 layout, clipping, focus, and
  responsive rules. No global selector changes.
- `section-two-artwork.ts`: immutable source, output, dimensions, initial
  position, and textual description.
- tests: lock semantics, hooks, native behavior, paths, dimensions, and homepage
  order.

`app/page.tsx` adds `<PhotoRewritten />` immediately after `<DistanceHero />`.
No index barrel is required.

## 14. Artwork Manifest

The manifest exposes:

```ts
export const SECTION_TWO_ARTWORK = {
  source: "/artworks/hero/typefield-architecture-source.webp",
  output: "/artworks/hero/typefield-architecture-composite.webp",
  sourceSize: { width: 2400, height: 1600 },
  initialPosition: 50,
  description:
    "The comparison shows a solitary figure beside civic architecture. The left side is the source photograph and the right side is reconstructed from words.",
} as const;
```

The literal immutable paths are intentional. Section 2 does not import the
complete hero manifest or depend on hero parallax-layer structure.

## 15. Performance Contract

- No new artwork file is added or duplicated.
- Section 2 images remain below the fold and use normal lazy loading.
- Both images reserve the same 3:2 space before loading, targeting CLS below
  `0.1`.
- `sizes` reflects the frame width at mobile and desktop.
- Pointer movement updates one CSS custom property and one ARIA attribute. It
  does not update React state.
- No canvas, image processing, WebGL, or continuous animation loop runs in this
  section.
- The later GSAP enhancement must preserve page INP below `200ms` and must not
  meaningfully regress LCP.

## 16. Testing and QA

### Automated tests

- manifest test locks paths, dimensions, initial position, and description;
- component test asserts one `h2`, exact copy, `id="process"`, and exact
  `data-gsap` hooks;
- comparison test asserts native range semantics and initial value;
- comparison test dispatches an `input` event and verifies the CSS custom
  property plus `aria-valuetext` without requiring React state;
- homepage test verifies the Section 2 heading follows the hero heading and the
  hero link still targets `#process`;
- existing static motion boundary continues to reject GSAP or Motion imports
  under `components/home/**` during this implementation round.

### Browser QA viewports

```text
360x800
390x844
768x1024
1280x720
1440x900
1920x1080
```

At each viewport verify:

- no horizontal overflow;
- both image layers remain pixel-aligned;
- frame and captions do not shift during loading;
- range works with pointer and keyboard;
- focus is visible;
- source and type labels are not placed over the image;
- no heading orphan or control collision appears;
- Section 1 remains unchanged.

Run a reduced-motion pass and a JavaScript-disabled visual pass before release.

### Repository gates

```text
npm test -- --run
npm run lint
npm run typecheck
npm run build
```

## 17. Allowed Files

Codex may create or modify only:

```text
app/page.tsx
app/page.test.tsx
components/home/sections/photo-rewritten/**
lib/section-two-artwork.ts
lib/section-two-artwork.test.ts
docs/superpowers/specs/2026-07-20-section-2-editorial-proof-design.md
docs/superpowers/plans/2026-07-20-section-2-editorial-proof.md
```

No new `public/artworks/section-2/**` file is necessary because the approved
immutable hero assets are reused.

## 18. Non-Goals

- no Section 1 change;
- no Section 3 or later homepage work;
- no Studio or engine change;
- no global CSS change;
- no package installation;
- no new photography;
- no duplicate image export;
- no pinning, custom cursor, loader, route transition, marquee, WebGL, or canvas;
- no GSAP, Draggable, InertiaPlugin, or ScrollTrigger implementation in the
  static foundation round;
- no extra CTA, testimonial, award badge, or decorative metadata.

## 19. Acceptance Criteria

- Section 2 immediately follows Section 1 and owns `id="process"`.
- The approved heading and 12-word body are the only section introduction.
- Source and output use the exact same aligned frame.
- The initial server render visibly contains both states.
- Pointer and keyboard can update the comparison after hydration.
- The component does not use React state for continuous input values.
- The comparison remains understandable when JavaScript or animation is absent.
- The four required GSAP hooks exist exactly once each.
- Mobile uses the same comparison concept rather than cards or a carousel.
- Reduced motion retains the useful comparison while removing entrance and
  inertia.
- No horizontal overflow occurs at any approved viewport.
- No GSAP or Motion import is added to `components/home/**` in this round.
- Test, lint, typecheck, and production build gates pass.
- Claude-owned files and `.claude/**` remain untouched.

## 20. Implementation Gate

Implementation is blocked until the user reviews this written specification.
After approval, Codex must use the writing-plans workflow and produce
`docs/superpowers/plans/2026-07-20-section-2-editorial-proof.md` before touching
production code.
