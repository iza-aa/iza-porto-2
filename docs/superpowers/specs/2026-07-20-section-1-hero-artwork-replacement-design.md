# Section 1 Hero Artwork Replacement Design

**Date:** 2026-07-20

**Status:** Approved for implementation planning

**Owner:** Codex

**Task ID:** `CODEX-HOME-S1-ART-02`

## 1. Decision

Replace the current synthetic portrait in Homepage Section 1 with an original,
black-and-white editorial photograph of a solitary figure crossing monumental
brutalist architecture. The photograph becomes TYPEFIELD artwork through the
project's own glyph-rendering process; generated text or ASCII marks must not be
baked into the source photograph.

This is a narrow, user-authorized exception to the existing parallel-work
protocol, which otherwise keeps Codex on Homepage Section 2. Claude remains the
owner of studio GSAP work. Codex may change only the Section 1 artwork assets,
their manifest and tests, and any Section 1 crop values proven necessary by
visual QA.

## 2. Why the Current Artwork Fails

The existing hero image is not suitable for the quality bar:

- The face and hand have an uncanny, synthetic appearance.
- A conventional beauty-portrait crop gives the project no authored narrative.
- Dense glyph noise flattens the silhouette instead of revealing depth.
- The image feels like a demonstration filter rather than an editorial work.
- The subject provides weak foreground, middle-ground, and background
  separation for the intended distance parallax.

The replacement must solve those problems at the source-image level. Filters,
grain, or motion must not be used to disguise a weak photograph.

## 3. Research Principle

The artwork follows a subject-native interaction principle visible in
[Getty's Tracing Art](https://www.getty.edu/tracingart): the visual operation
should express the meaning of the product. It also follows the authored-brand
principle documented in the
[Studio Alphonse case study](https://www.michaelbernard.fr/studio-alphonse):
the interaction language comes from the identity rather than being attached as
decoration. Finally, the implementation must preserve the usability and
performance discipline described in
[Noomo's Awwwards case study](https://www.awwwards.com/new-focus-new-brand-new-website.html).

The target is Awwwards-caliber cohesion and craft. No implementation can
guarantee a jury result, but every decision must be defensible across design,
creativity, usability, content, performance, responsiveness, and accessibility.

## 4. Final Art Direction

### 4.1 Scene

The source is a cinematic architectural photograph rather than a portrait:

- one solitary, gender-neutral adult figure;
- a long dark coat with a clean silhouette and no visible branding;
- the figure crosses or descends a monumental concrete stair or elevated
  brutalist passage;
- a high oblique camera angle makes the geometry read as an abstract field;
- a long directional shadow creates a distinct foreground layer;
- mist or overexposed architectural negative space occupies the left side;
- no crowds, vehicles, plants, signage, letters, or decorative props.

The image should feel like a still from an independently art-directed
architecture film, not fashion advertising, stock photography, surveillance
footage, dystopian concept art, or an AI fantasy scene.

### 4.2 Composition

The master composition remains landscape `3:2` at `2400x1600`:

- the figure's visual center sits near `68% x / 46% y`;
- the figure and primary structural junction remain inside a mobile-safe region
  from approximately `52%` to `82%` of the master width;
- the left `38%` is low-detail tonal breathing room for the existing hero copy;
- the strongest architectural diagonal enters from lower right and resolves
  near the upper middle;
- the horizon must not bisect the headline or resemble a standard landscape
  horizon;
- no important feature touches the outer `4%` crop-safety margin.

The layout remains image-as-canvas. The replacement must not turn the hero into
a generic text-left/image-right split.

### 4.3 Tone and Material

- monochrome silver-gelatin character;
- off-white highlights compatible with the site's paper token;
- carbon-black coat and shadow compatible with the ink token;
- restrained organic film grain with visible midtone texture;
- slightly burned highlights and soft halation only where caused by light;
- crisp architectural edges around the focal subject;
- no beige luxury grade, HDR clarity, glossy skin, bloom haze, neon, colored
  lighting, fake lens flare, or fashionable AI color grading;
- the site's signal red remains a UI color and is not baked into the photograph.

### 4.4 Human Depiction

The face is not a focal element. It may be turned away, obscured naturally by
the camera angle, or too small to identify. Hands must either be naturally
formed and visually coherent or remain outside the readable focal area. The
figure must have plausible anatomy, weight, contact with the stair surface, and
a shadow consistent with the lighting direction.

## 5. Source Generation Contract

Use the built-in image-generation path to create a clean photographic source.
The final generation prompt must preserve this production intent:

```text
Use case: photorealistic-natural
Asset type: full-bleed landing-page hero source photograph
Primary request: Create an art-directed black-and-white architectural
photograph of one solitary adult in a long dark coat crossing a monumental
brutalist concrete stair or elevated passage.
Scene/backdrop: vast raw concrete planes, high oblique viewpoint, restrained
atmospheric mist, no visible city clutter.
Composition/framing: landscape 3:2; figure near 68% x and 46% y; long shadow as
a separate readable shape; quiet low-detail negative space across the left 38%;
strong diagonal architecture from lower right toward upper middle; preserve the
subject inside a central-right mobile-safe crop.
Style/medium: photorealistic editorial architecture photography, analog
silver-gelatin print, independent art-film still, subtle real film grain.
Lighting/mood: hard directional morning light, deep carbon blacks, off-white
highlights, contemplative and precise rather than dystopian.
Constraints: physically plausible architecture, anatomy, foot contact and
shadow; no text, glyphs, ASCII art, logo, watermark or signage; face is not the
focal point.
Avoid: stock-photo staging, centered fashion portrait, uncanny face or hands,
cyberpunk, sci-fi structures, glossy CGI, excessive fog, fake film borders,
HDR, sepia, color accents and decorative objects.
```

Generation produces the photographic source only. TYPEFIELD conversion and
depth-layer extraction happen locally so all typographic detail remains
intentional, aligned, and reproducible.

## 6. Selection Gate

Do not install the first generated result automatically. A candidate passes only
when all of the following are true:

1. The silhouette and architecture remain legible at a small thumbnail size.
2. The left copy zone is calm without looking artificially blank.
3. Anatomy, ground contact, perspective, and shadow direction are plausible.
4. The image has at least three separable depth regions.
5. Both desktop and mobile crops preserve the subject and primary diagonal.
6. The scene does not resemble stock photography or a common AI prompt trope.
7. The photograph remains compelling before any glyph conversion or motion.

If any gate fails, perform a targeted regeneration. Do not attempt to rescue the
candidate with CSS overlays.

## 7. Typographic Transformation

The photograph is converted into a restrained typographic field using the
project's rendering rules:

- use the project's approved mono typography and calibrated glyph darkness;
- preserve broad light areas instead of filling every cell with noise;
- prioritize silhouette, architectural edges, and the long shadow;
- make glyph density subordinate to tonal structure;
- keep individual glyphs discoverable at close range and coherent as an image
  at medium range;
- avoid pseudo-random letters that form distracting accidental words;
- use a consistent baseline grid and stable character aspect ratio;
- keep the composite and every parallax layer pixel-aligned.

The master output remains `2400x1600`. The replacement uses an immutable
`typefield-architecture-*` asset family so Next.js and browser image caches
cannot serve the retired portrait artwork:

```text
public/artworks/hero/typefield-architecture-composite.webp
public/artworks/hero/typefield-architecture-bg.webp
public/artworks/hero/typefield-architecture-mid.webp
public/artworks/hero/typefield-architecture-fg.webp
```

The clean photographic master must also be retained as:

```text
public/artworks/hero/typefield-architecture-source.webp
```

It is a production source and future generator reference, not a visible extra
layer in the static hero.

## 8. Depth-Layer Model

All layers share the same dimensions and transparent canvas:

- `bg`: distant concrete, mist, quiet grain, and sparse environmental glyphs;
- `mid`: primary stair geometry and the main body of the figure;
- `fg`: the long shadow, nearest rail or concrete edge, and only the strongest
  local glyph detail;
- `composite`: visually identical aligned assembly used when animation is
  absent or reduced.

Layer assignment follows scene depth and occlusion, not arbitrary luminance
thresholds. A dark distant wall belongs to `bg`; a pale near edge may belong to
`fg`. Masks must not create halos, repeated outlines, black matte contamination,
or visible seams when layers move.

## 9. Responsive and Reduced-Motion Behavior

- Desktop uses an initial focal position near `68% 46%`, adjusted only after
  browser QA.
- Mobile uses a tighter central-right crop that includes the complete figure,
  foot contact, and enough shadow to read the action.
- The existing mobile copy scrim may be tuned only if contrast testing proves
  it necessary; it must not cover the subject.
- Reduced motion displays the composite alone with no missing content.
- The source art remains decorative in the hero and keeps the existing empty
  alternative text.
- The artwork must remain coherent at `390x844`, `768x1024`, `1440x900`, and
  `1920x1080`.

## 10. Performance Contract

- Use WebP outputs sized exactly for the current manifest.
- Preserve transparency only for the three motion layers; the composite and
  source remain opaque.
- Each layer should be compressed without producing halos around glyphs or the
  figure.
- Avoid adding runtime segmentation, image processing, or another animation
  library to the homepage.
- Keep the existing Next.js image loading model unless measured QA proves a
  change is necessary.
- Verify that the replacement does not introduce a meaningful LCP regression.

## 11. Allowed Files

Codex may modify during implementation:

```text
public/artworks/hero/typefield-architecture-source.webp
public/artworks/hero/typefield-architecture-composite.webp
public/artworks/hero/typefield-architecture-bg.webp
public/artworks/hero/typefield-architecture-mid.webp
public/artworks/hero/typefield-architecture-fg.webp
scripts/build-hero-artwork.mjs
scripts/build-hero-artwork.test.mjs
lib/hero-artwork.ts
lib/hero-artwork.test.ts
components/home/sections/distance-hero/distance-hero.module.css
components/home/sections/distance-hero/hero-artwork.test.tsx
docs/superpowers/plans/2026-07-20-section-1-hero-artwork-replacement.md
```

The CSS and component test files may change only when crop or visual-fallback QA
requires it. No structural Section 1 redesign is included.

## 12. Restricted Files and Parallel Safety

Codex must not modify or stage:

```text
.claude/**
next-env.d.ts
components/studio/**
app/globals.css
app/layout.tsx
package.json
package-lock.json
```

Codex must also avoid GSAP integration, studio behavior, dependency changes,
global typography changes, and any file Claude reports as actively owned. If a
new collision appears, implementation pauses at the file boundary; no silent
merge or overwrite is allowed.

The artwork builder may use `sharp` already present in the installed Next.js
toolchain, but `package.json` and `package-lock.json` remain unchanged. It must
reuse a temporary JavaScript compilation of the existing `engine/sample-grid.ts`
and `engine/glyph-field.ts` modules rather than introduce a second tonal or glyph
mapping algorithm. Temporary compiled engine files are created only beneath the
resolved workspace path `D:\iza-porto-2\tmp\hero-engine` and are removed after
asset generation.

## 13. Verification

Implementation is complete only after:

- manifest and component tests pass;
- full project lint and test commands pass, excluding pre-existing failures
  documented before the change;
- every artwork file reports `2400x1600`;
- layer transparency and composite alignment are verified;
- browser screenshots pass at all four approved viewports;
- normal and reduced-motion states remain visually complete;
- no restricted or Claude-owned file appears in the staged diff;
- a final human visual review confirms that the new photograph is strong before
  motion, type conversion, and interface chrome are considered.

## 14. Non-Goals

This task does not:

- redesign the hero copy, navigation, CTA, or layout structure;
- implement or revise GSAP parallax;
- change Homepage Section 2;
- change the studio generator;
- introduce new colors or fonts;
- generate multiple visible hero subjects;
- make award claims or add Awwwards branding to the site.
