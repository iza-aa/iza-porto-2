# TYPEFIELD Section 1 Static Hero Design

Status: Approved direction, ready for user review

## 1. Scope

This spec covers the homepage navigation and Section 1, "Distance Is Detail."
It defines the visual hierarchy, responsive layout, component boundaries,
asset contract, accessibility behavior, and stable DOM hooks that Claude's
GSAP research can animate later.

This phase does not install GSAP, create a ScrollTrigger, or implement the
Canvas renderer in the hero. It builds the static composition first so motion
can enhance a page that already works without JavaScript animation.

## 2. Selected approach

Use a static-first layered artwork composition.

Three approaches were considered:

1. **Static-first layered artwork, selected.** Build the final semantic layout
   and responsive styling around three pre-rendered artwork layers. Add GSAP
   after composition, typography, and cropping are stable. This creates the
   clearest boundary between Codex's component work and Claude's motion
   research.
2. **Canvas-first hero.** Connect the live renderer before layout work. This
   proves the final technology earlier, but makes art direction, performance,
   and scroll behavior change at the same time.
3. **Animation-first prototype.** Build ScrollTrigger against temporary boxes.
   This is fast for testing pinning, but motion values would be tuned against a
   composition that will be replaced.

The selected approach minimizes rework and preserves the blueprint's build
order: pre-rendered artwork first, Canvas only after static choreography is
correct.

## 3. Experience design

The first viewport must communicate the product before the visitor reaches the
generator.

- A full-bleed typographic artwork occupies the visual field.
- The image reads as a photograph at normal distance.
- The wordmark and navigation remain above the artwork.
- The headline, body, and actions sit in the lower-left safe area.
- Copy is placed over a controlled low-detail region, never over the subject's
  face or the artwork's primary focal point.
- One signal-red action, "Create yours," is the primary conversion point.
- "See the process" is a quiet text link to the process section.
- The complete value proposition and both actions remain available when
  animation is disabled or fails to load.

Working visible copy:

- Headline: `Every image has a language.`
- Body: `Rewrite a photograph with your own words, then shape how the light becomes type.`
- Primary action: `Create yours`
- Secondary action: `See the process`

## 4. Layout contract

### Desktop, 1024px and wider

- The static section wrapper uses `100svh`. The later GSAP enhancement raises
  it to approximately `220dvh` only after ScrollTrigger is active, preventing
  an empty scroll tail when motion is unavailable.
- The visual stage is `100dvh` and initially occupies the top of the wrapper.
- Navigation is one line, no taller than `72px`, with wordmark left and links
  right.
- Copy width is capped at `620px` and aligned to the same outer page gutter as
  the navigation.
- The copy block sits no lower than `48px` from the viewport bottom and clears
  the navigation by at least `96px`.
- Artwork layers use `object-fit: cover` with a shared focal-position token so
  all three crops remain registered.

### Tablet, 768px to 1023px

- The same layered composition remains full viewport.
- Navigation keeps the wordmark and primary action. Anchor links may be hidden
  if they cannot remain on one line.
- Copy width is capped at `34rem`.
- Pointer drift is not part of the layout contract.

### Mobile, below 768px

- The stage uses at least `100svh` and allows content height to grow when text
  wraps.
- The artwork uses a dedicated mobile focal-position token.
- Copy stays in normal document flow at the bottom of the stage so browser
  chrome changes do not clip the CTA.
- The headline target is two to four lines, never a forced single line.
- Both actions have at least a `44px` touch target.
- The static composition is the canonical reduced-motion layout.

## 5. Artwork contract

The supplied screenshot is a style reference, not a production asset. The
production hero uses an original, clean artwork suite exported from one source
composition:

```text
public/artworks/hero/typefield-bg.webp
public/artworks/hero/typefield-mid.webp
public/artworks/hero/typefield-fg.webp
public/artworks/hero/typefield-composite.webp
```

Requirements:

- All files share identical pixel dimensions and crop registration.
- `bg`, `mid`, and `fg` have transparent regions where required.
- `composite` is rendered as the base beneath the transparent motion layers,
  and is also the static fallback and social-preview source.
- Desktop source ratio is at least `16:10`; mobile framing is defined through
  focal-position tokens rather than a stretched image.
- No browser chrome, overlay controls, watermarks, or unlicensed source imagery.
- The artwork stays monochrome so paper, ink, and signal red remain the only
  interface colors.

If a layer fails to load, the paper background and readable copy remain. The
composite image is the no-motion fallback, not an empty placeholder.

## 6. Component architecture

```text
app/
  page.tsx
components/
  home/
    navigation/
      site-navigation.tsx
      site-navigation.test.tsx
      site-navigation.module.css
    sections/
      distance-hero/
        distance-hero.tsx
        distance-hero.test.tsx
        distance-hero.module.css
        hero-artwork.tsx
        hero-copy.tsx
        hero-motion-root.tsx
```

Responsibilities:

- `app/page.tsx` remains a Server Component and owns homepage section order.
- `SiteNavigation` owns semantic navigation, anchors, and the `/create` link.
- `DistanceHero` owns Section 1 composition and accessible labelling.
- `HeroArtwork` owns the three registered visual layers and the composite
  fallback contract.
- `HeroCopy` owns the headline, body, and actions. It contains no motion code.
- `HeroMotionRoot` is the only Client Component in this section. In the static
  phase it provides the root and stable refs. Later it will own the single GSAP
  context, timeline, reduced-motion branch, and cleanup.
- Section styling stays in CSS Modules. Global CSS contains only tokens,
  resets, and cross-page primitives.

This boundary allows static Server Component content to remain readable while
the future client leaf owns animation lifecycle.

## 7. Stable motion hooks

The static components expose the following hooks from Claude's GSAP mapping.
No other hero element receives a `data-gsap` attribute without a spec change.

```text
home-nav-root
home-nav-mark
home-nav-link-work
home-nav-link-process
home-nav-cta
home-s1-pin
home-s1-layer-bg
home-s1-layer-mid
home-s1-layer-fg
home-s1-headline
home-s1-body
home-s1-cta-primary
home-s1-cta-secondary
```

Event-specific names such as pointer, hover, and press are behaviors, not extra
DOM nodes. They must not be added as duplicate `data-gsap` attributes.

The pinned wrapper is never transformed. Future GSAP code may transform only
the artwork layers and copy children.

## 8. Reduced motion and failure behavior

- The initial HTML and CSS show all copy and actions. Content is never hidden
  by default while waiting for JavaScript.
- With `prefers-reduced-motion: reduce`, the composite artwork is shown at the
  medium-distance crop, the wrapper collapses to the static content height,
  and no pin, zoom, parallax, drift, or entrance reveal is created.
- Touch input never enables pointer drift.
- If GSAP fails to import, the page remains the same usable static composition.
- If artwork fails, the headline, body, navigation, and actions remain readable
  on the paper background.

## 9. Accessibility

- The page contains one `h1` in `HeroCopy`.
- Navigation uses a named `nav` landmark.
- The layered artwork is decorative and hidden from the accessibility tree.
- `DistanceHero` includes a concise visually hidden description of the final
  typographic artwork.
- Focus order follows DOM order: wordmark, Work, Process, Create, primary CTA,
  secondary CTA.
- All focus states use the existing focus token and remain visible above the
  artwork.
- Text contrast is checked against the darkest and lightest areas of the final
  composite, not only against the paper token.

## 10. Ownership during parallel work

Codex owns:

```text
app/page.tsx
components/home/**
public/artworks/hero/**
```

Claude researches and documents GSAP behavior. Claude does not edit the files
above while Codex builds the static component contract. Dependency, global CSS,
configuration, Git, and integration changes remain Codex-owned.

Claude's research may refine motion timing and plugin choice, but it must use
the stable hooks in section 7 or explicitly request a contract change before
implementation.

## 11. Verification criteria

Automated checks:

- `app/page.test.tsx` verifies the one `h1`, primary action, secondary action,
  and navigation anchors.
- `site-navigation.test.tsx` verifies semantic navigation and unique motion
  hooks.
- `distance-hero.test.tsx` verifies all three artwork layers, composite
  fallback, accessible description, and exact motion-hook coverage.
- A source scan verifies no GSAP or Motion import exists during the static
  phase.
- The full Vitest, ESLint, TypeScript, and production-build checks pass.

Manual visual checks:

- Validate `1280x720`, `1440x900`, `390x844`, and `360x800`.
- Confirm no horizontal overflow.
- Confirm both CTAs remain visible without scrolling inside the first visual
  stage.
- Confirm copy remains readable with the final composite artwork.
- Confirm the page remains complete with JavaScript disabled.

## 12. Out of scope

- GSAP installation and plugin registration
- ScrollTrigger implementation and tuning
- Pointer drift implementation
- Live Canvas hero rendering
- Sections 2 through 9
- `/create` studio changes
- `/work/[slug]` routes

These belong to separate plans after the static Section 1 contract is reviewed.
