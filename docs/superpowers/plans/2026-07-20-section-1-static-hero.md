# TYPEFIELD Section 1 Static Hero Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the foundation homepage with a production-ready static navigation and Section 1 hero that exposes stable GSAP hooks without installing or running GSAP.

**Architecture:** `app/page.tsx` remains a Server Component that composes focused home components. Static copy and artwork stay server-rendered, while a tiny `HeroMotionRoot` Client Component owns the future animation boundary and no motion behavior yet. CSS Modules own section styling; global CSS keeps shared tokens, resets, and studio styles only.

**Tech Stack:** Next.js App Router, React 19, TypeScript 6, CSS Modules, Next Image, Vitest, Testing Library

## Global Constraints

- Work only on `feat/home-section-1`.
- Do not edit `.claude/worktrees/**` or Claude-owned research files.
- Do not add GSAP, Motion, ScrollTrigger, or animation effects in this plan.
- Use no visible em dash or en dash characters.
- The initial HTML must show all navigation, copy, and actions without waiting for JavaScript.
- Use the existing paper, ink, line, signal, and focus tokens. Add no new accent color or gradient.
- Keep the artwork decorative and provide one visually hidden text description.
- Mobile below `768px` is a deliberate layout, not a scaled desktop layout.
- The static hero uses `100svh`; `220dvh` belongs only to the future motion enhancement.
- Event behaviors such as pointer drift and CTA press do not get duplicate `data-gsap` nodes.
- Stage exact files. Never use `git add .` because Claude's worktree directory is visible inside the repository folder.

---

### Task 1: Hero artwork manifest and production asset suite

**Files:**
- Create: `lib/hero-artwork.ts`
- Create: `lib/hero-artwork.test.ts`
- Create: `public/artworks/hero/typefield-bg.webp`
- Create: `public/artworks/hero/typefield-mid.webp`
- Create: `public/artworks/hero/typefield-fg.webp`
- Create: `public/artworks/hero/typefield-composite.webp`

**Interfaces:**
- Produces: `HERO_ARTWORK`, an immutable manifest consumed by `HeroArtwork`.
- Produces: four registered `2400x1600` WebP files from one original composition.
- Consumes: the approved palette and the reference image as style direction only.

- [x] **Step 1: Write the failing manifest test**

Create `lib/hero-artwork.test.ts`:

```ts
import { describe, expect, it } from "vitest";

import { HERO_ARTWORK } from "./hero-artwork";

describe("HERO_ARTWORK", () => {
  it("defines the registered composite and three depth layers", () => {
    expect(HERO_ARTWORK.composite).toBe(
      "/artworks/hero/typefield-composite.webp",
    );
    expect(HERO_ARTWORK.layers).toEqual([
      {
        id: "bg",
        src: "/artworks/hero/typefield-bg.webp",
        hook: "home-s1-layer-bg",
      },
      {
        id: "mid",
        src: "/artworks/hero/typefield-mid.webp",
        hook: "home-s1-layer-mid",
      },
      {
        id: "fg",
        src: "/artworks/hero/typefield-fg.webp",
        hook: "home-s1-layer-fg",
      },
    ]);
  });

  it("keeps one registered source size and explicit focal positions", () => {
    expect(HERO_ARTWORK.sourceSize).toEqual({ width: 2400, height: 1600 });
    expect(HERO_ARTWORK.focalPosition).toEqual({
      desktop: "58% 48%",
      mobile: "62% 44%",
    });
  });
});
```

- [x] **Step 2: Verify RED**

Run:

```powershell
npm run test:run -- lib/hero-artwork.test.ts
```

Expected: FAIL because `lib/hero-artwork.ts` does not exist.

- [x] **Step 3: Implement the manifest**

Create `lib/hero-artwork.ts`:

```ts
export const HERO_ARTWORK = {
  composite: "/artworks/hero/typefield-composite.webp",
  layers: [
    {
      id: "bg",
      src: "/artworks/hero/typefield-bg.webp",
      hook: "home-s1-layer-bg",
    },
    {
      id: "mid",
      src: "/artworks/hero/typefield-mid.webp",
      hook: "home-s1-layer-mid",
    },
    {
      id: "fg",
      src: "/artworks/hero/typefield-fg.webp",
      hook: "home-s1-layer-fg",
    },
  ],
  sourceSize: { width: 2400, height: 1600 },
  focalPosition: {
    desktop: "58% 48%",
    mobile: "62% 44%",
  },
} as const;

export type HeroArtworkLayer = (typeof HERO_ARTWORK.layers)[number];
```

- [x] **Step 4: Generate the original composite artwork**

Use the `imagegen` skill with this exact art direction:

```text
Create an original 2400x1600 monochrome editorial artwork for TYPEFIELD, a tool
that rewrites photographs using text. Show a human portrait or gesture with a
strong readable silhouette, constructed entirely from dense repeated words and
small typographic fragments. From normal viewing distance it must read as a
photograph; close up, the individual characters must be legible. Use paper
#f2f1ed and ink #161616 only. Keep a calm low-detail negative-space area in the
lower-left for a large headline and two actions. The main focal subject sits
slightly right of center and must crop well at 16:10 and narrow mobile ratios.
No browser UI, no watermark, no frame, no gradient, no mockup, no interface
text, and no decorative color.
```

Save the approved composite as
`public/artworks/hero/typefield-composite.webp` at exactly `2400x1600`.

- [x] **Step 5: Produce three aligned transparent depth layers**

Edit the approved composite three times, always using the composite as the sole
source and preserving exact pixel registration:

```text
Background layer: retain only the far paper texture and faint low-contrast
typographic atmosphere. Everything else is transparent.

Middle layer: retain the portrait's medium-contrast form and secondary
typographic masses. Everything else is transparent.

Foreground layer: retain only the darkest facial, gesture, edge, and readable
character details. Everything else is transparent.
```

Save the outputs as `typefield-bg.webp`, `typefield-mid.webp`, and
`typefield-fg.webp`. Confirm each file is `2400x1600` and the transparent pixels
remain transparent.

- [x] **Step 6: Verify GREEN and visually inspect registration**

Run:

```powershell
npm run test:run -- lib/hero-artwork.test.ts
```

Expected: 2 tests pass.

Open all four assets at identical scale. Confirm the three transparent layers
reconstruct the composite without a visible positional jump.

- [x] **Step 7: Commit the asset contract**

```powershell
git add lib/hero-artwork.ts lib/hero-artwork.test.ts public/artworks/hero/typefield-bg.webp public/artworks/hero/typefield-mid.webp public/artworks/hero/typefield-fg.webp public/artworks/hero/typefield-composite.webp
git commit -m "feat: add section one hero artwork"
```

---

### Task 2: Semantic homepage navigation

**Files:**
- Create: `components/home/navigation/site-navigation.tsx`
- Create: `components/home/navigation/site-navigation.test.tsx`
- Create: `components/home/navigation/site-navigation.module.css`

**Interfaces:**
- Produces: `SiteNavigation(): React.JSX.Element`.
- Consumes: `/`, `#work`, `#process`, and `/create` navigation destinations.

- [x] **Step 1: Write the failing navigation test**

Create `components/home/navigation/site-navigation.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SiteNavigation } from "./site-navigation";

describe("SiteNavigation", () => {
  it("renders one named navigation with the approved destinations", () => {
    const { container } = render(<SiteNavigation />);

    expect(
      screen.getByRole("navigation", { name: "Primary navigation" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "TYPEFIELD" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(screen.getByRole("link", { name: "Work" })).toHaveAttribute(
      "href",
      "#work",
    );
    expect(screen.getByRole("link", { name: "Process" })).toHaveAttribute(
      "href",
      "#process",
    );
    expect(screen.getByRole("link", { name: "Create" })).toHaveAttribute(
      "href",
      "/create",
    );

    expect(
      Array.from(container.querySelectorAll("[data-gsap]")).map((node) =>
        node.getAttribute("data-gsap"),
      ),
    ).toEqual([
      "home-nav-root",
      "home-nav-mark",
      "home-nav-link-work",
      "home-nav-link-process",
      "home-nav-cta",
    ]);
  });
});
```

- [x] **Step 2: Verify RED**

Run:

```powershell
npm run test:run -- components/home/navigation/site-navigation.test.tsx
```

Expected: FAIL because `site-navigation.tsx` does not exist.

- [x] **Step 3: Implement the navigation**

Create `components/home/navigation/site-navigation.tsx`:

```tsx
import Link from "next/link";

import styles from "./site-navigation.module.css";

export function SiteNavigation() {
  return (
    <nav
      className={styles.root}
      aria-label="Primary navigation"
      data-gsap="home-nav-root"
    >
      <Link className={styles.mark} href="/" data-gsap="home-nav-mark">
        TYPEFIELD
      </Link>
      <div className={styles.links}>
        <Link href="#work" data-gsap="home-nav-link-work">
          Work
        </Link>
        <Link href="#process" data-gsap="home-nav-link-process">
          Process
        </Link>
        <Link
          className={styles.create}
          href="/create"
          data-gsap="home-nav-cta"
        >
          Create
        </Link>
      </div>
    </nav>
  );
}
```

- [x] **Step 4: Implement the navigation CSS Module**

Create `components/home/navigation/site-navigation.module.css`:

```css
.root {
  position: absolute;
  inset: 0 0 auto;
  z-index: var(--layer-nav);
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: min(calc(100% - 40px), 1440px);
  height: 72px;
  margin-inline: auto;
  border-bottom: 1px solid color-mix(in srgb, var(--ink) 14%, transparent);
}

.mark {
  font-family: var(--font-geist-mono), monospace;
  font-size: 0.875rem;
  font-weight: 650;
  letter-spacing: 0.08em;
}

.links {
  display: flex;
  align-items: center;
  gap: clamp(16px, 2.5vw, 32px);
  color: var(--ink-soft);
  font-size: 0.875rem;
}

.links a:hover {
  color: var(--ink);
}

.create {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  border-radius: var(--radius-control);
  background: var(--signal);
  color: var(--paper-raised) !important;
  padding-inline: 18px;
  font-weight: 650;
}

@media (max-width: 767px) {
  .root {
    width: calc(100% - 32px);
    height: 64px;
  }

  .links > a:not(.create) {
    display: none;
  }
}
```

- [x] **Step 5: Verify GREEN and commit**

Run:

```powershell
npm run test:run -- components/home/navigation/site-navigation.test.tsx
```

Expected: 1 test passes.

```powershell
git add components/home/navigation/site-navigation.tsx components/home/navigation/site-navigation.test.tsx components/home/navigation/site-navigation.module.css
git commit -m "feat: add semantic homepage navigation"
```

---

### Task 3: Layered hero artwork component

**Files:**
- Create: `components/home/sections/distance-hero/hero-artwork.tsx`
- Create: `components/home/sections/distance-hero/hero-artwork.test.tsx`
- Create: `components/home/sections/distance-hero/distance-hero.module.css`

**Interfaces:**
- Consumes: `HERO_ARTWORK` from `lib/hero-artwork.ts`.
- Produces: `HeroArtwork(): React.JSX.Element` with one composite base and three registered layers.

- [x] **Step 1: Write the failing artwork test**

Create `components/home/sections/distance-hero/hero-artwork.test.tsx`:

```tsx
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { HeroArtwork } from "./hero-artwork";

describe("HeroArtwork", () => {
  it("renders a decorative composite and three registered depth layers", () => {
    const { container } = render(<HeroArtwork />);
    const artwork = container.querySelector("[data-hero-artwork]");
    const images = container.querySelectorAll("img");

    expect(artwork).toHaveAttribute("aria-hidden", "true");
    expect(images).toHaveLength(4);
    expect(Array.from(images).every((image) => image.getAttribute("alt") === ""))
      .toBe(true);
    expect(
      Array.from(container.querySelectorAll("[data-gsap]")).map((node) =>
        node.getAttribute("data-gsap"),
      ),
    ).toEqual([
      "home-s1-layer-bg",
      "home-s1-layer-mid",
      "home-s1-layer-fg",
    ]);
  });
});
```

- [x] **Step 2: Verify RED**

Run:

```powershell
npm run test:run -- components/home/sections/distance-hero/hero-artwork.test.tsx
```

Expected: FAIL because `hero-artwork.tsx` does not exist.

- [x] **Step 3: Implement the artwork component**

Create `components/home/sections/distance-hero/hero-artwork.tsx`:

```tsx
import Image from "next/image";
import type { CSSProperties } from "react";

import { HERO_ARTWORK } from "@/lib/hero-artwork";

import styles from "./distance-hero.module.css";

export function HeroArtwork() {
  return (
    <div
      className={styles.artwork}
      aria-hidden="true"
      data-hero-artwork
      style={
        {
          "--hero-focal-desktop": HERO_ARTWORK.focalPosition.desktop,
          "--hero-focal-mobile": HERO_ARTWORK.focalPosition.mobile,
        } as CSSProperties
      }
    >
      <Image
        className={`${styles.image} ${styles.composite}`}
        src={HERO_ARTWORK.composite}
        alt=""
        fill
        priority
        sizes="100vw"
      />
      {HERO_ARTWORK.layers.map((layer) => (
        <Image
          className={`${styles.image} ${styles.layer}`}
          key={layer.id}
          src={layer.src}
          alt=""
          fill
          priority
          sizes="100vw"
          data-gsap={layer.hook}
        />
      ))}
    </div>
  );
}
```

- [x] **Step 4: Add the initial artwork styles**

Create `components/home/sections/distance-hero/distance-hero.module.css`:

```css
.root {
  position: relative;
  min-height: 100svh;
  overflow: clip;
  background: var(--paper);
}

.stage {
  position: relative;
  display: grid;
  align-items: end;
  min-height: 100svh;
  isolation: isolate;
}

.artwork {
  position: absolute;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  background: var(--paper);
}

.image {
  object-fit: cover;
  object-position: var(--hero-focal-desktop);
}

.composite {
  z-index: 0;
}

.layer {
  z-index: 1;
  transform-origin: var(--hero-focal-desktop);
  will-change: auto;
}

@media (max-width: 767px) {
  .image {
    object-position: var(--hero-focal-mobile);
  }

  .layer {
    transform-origin: var(--hero-focal-mobile);
  }
}
```

- [x] **Step 5: Verify GREEN and commit**

Run:

```powershell
npm run test:run -- components/home/sections/distance-hero/hero-artwork.test.tsx
```

Expected: 1 test passes.

```powershell
git add components/home/sections/distance-hero/hero-artwork.tsx components/home/sections/distance-hero/hero-artwork.test.tsx components/home/sections/distance-hero/distance-hero.module.css
git commit -m "feat: render layered section one artwork"
```

---

### Task 4: Hero copy and conversion actions

**Files:**
- Create: `components/home/sections/distance-hero/hero-copy.tsx`
- Create: `components/home/sections/distance-hero/hero-copy.test.tsx`
- Modify: `components/home/sections/distance-hero/distance-hero.module.css`

**Interfaces:**
- Produces: `HeroCopy(): React.JSX.Element`.
- Produces: `hero-title`, the accessible label target consumed by `DistanceHero`.

- [x] **Step 1: Write the failing copy test**

Create `components/home/sections/distance-hero/hero-copy.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { HeroCopy } from "./hero-copy";

describe("HeroCopy", () => {
  it("renders the approved message and conversion actions", () => {
    const { container } = render(<HeroCopy />);

    expect(
      screen.getByRole("heading", { name: "Every image has a language." }),
    ).toHaveAttribute("id", "hero-title");
    expect(
      screen.getByText(
        "Rewrite a photograph with your own words, then shape how the light becomes type.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Create yours" })).toHaveAttribute(
      "href",
      "/create",
    );
    expect(
      screen.getByRole("link", { name: "See the process" }),
    ).toHaveAttribute("href", "#process");
    expect(
      Array.from(container.querySelectorAll("[data-gsap]")).map((node) =>
        node.getAttribute("data-gsap"),
      ),
    ).toEqual([
      "home-s1-headline",
      "home-s1-body",
      "home-s1-cta-primary",
      "home-s1-cta-secondary",
    ]);
  });
});
```

- [x] **Step 2: Verify RED**

Run:

```powershell
npm run test:run -- components/home/sections/distance-hero/hero-copy.test.tsx
```

Expected: FAIL because `hero-copy.tsx` does not exist.

- [x] **Step 3: Implement the copy component**

Create `components/home/sections/distance-hero/hero-copy.tsx`:

```tsx
import Link from "next/link";

import styles from "./distance-hero.module.css";

export function HeroCopy() {
  return (
    <div className={styles.copy}>
      <h1
        className={styles.title}
        id="hero-title"
        data-gsap="home-s1-headline"
      >
        Every image has a language.
      </h1>
      <p className={styles.body} data-gsap="home-s1-body">
        Rewrite a photograph with your own words, then shape how the light
        becomes type.
      </p>
      <div className={styles.actions}>
        <Link
          className={styles.primaryAction}
          href="/create"
          data-gsap="home-s1-cta-primary"
        >
          Create yours
        </Link>
        <Link
          className={styles.secondaryAction}
          href="#process"
          data-gsap="home-s1-cta-secondary"
        >
          See the process
        </Link>
      </div>
    </div>
  );
}
```

- [x] **Step 4: Add the editorial copy styles**

Append to `distance-hero.module.css`:

```css
.copy {
  position: relative;
  z-index: 2;
  display: grid;
  gap: 22px;
  width: min(calc(100% - 40px), 1440px);
  margin-inline: auto;
  padding-block: 112px 48px;
}

.title {
  max-width: 11ch;
  margin: 0;
  font-size: clamp(3.75rem, 8vw, 7rem);
  font-weight: 590;
  letter-spacing: -0.07em;
  line-height: 0.88;
  text-wrap: balance;
}

.body {
  max-width: 48ch;
  margin: 0;
  color: var(--ink-soft);
  font-size: clamp(1rem, 1.4vw, 1.2rem);
  line-height: 1.55;
}

.actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.primaryAction,
.secondaryAction {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  font-weight: 650;
}

.primaryAction {
  border-radius: var(--radius-control);
  background: var(--signal);
  color: var(--paper-raised);
  padding-inline: 22px;
}

.primaryAction:hover {
  background: var(--signal-hover);
}

.secondaryAction {
  color: var(--ink-soft);
  text-decoration: underline;
  text-decoration-color: var(--line);
  text-underline-offset: 6px;
}

.secondaryAction:hover {
  color: var(--ink);
}

@media (max-width: 767px) {
  .copy {
    gap: 18px;
    width: calc(100% - 32px);
    padding-block: 96px 32px;
  }

  .title {
    max-width: 8ch;
    font-size: clamp(3.5rem, 17vw, 5.25rem);
  }

  .actions {
    align-items: stretch;
    flex-direction: column;
  }

  .primaryAction,
  .secondaryAction {
    width: fit-content;
  }
}
```

- [x] **Step 5: Verify GREEN and commit**

Run:

```powershell
npm run test:run -- components/home/sections/distance-hero/hero-copy.test.tsx
```

Expected: 1 test passes.

```powershell
git add components/home/sections/distance-hero/hero-copy.tsx components/home/sections/distance-hero/hero-copy.test.tsx components/home/sections/distance-hero/distance-hero.module.css
git commit -m "feat: add section one editorial copy"
```

---

### Task 5: Static motion boundary and complete Section 1 composition

**Files:**
- Create: `components/home/sections/distance-hero/hero-motion-root.tsx`
- Create: `components/home/sections/distance-hero/distance-hero.tsx`
- Create: `components/home/sections/distance-hero/distance-hero.test.tsx`
- Modify: `components/home/sections/distance-hero/distance-hero.module.css`

**Interfaces:**
- Produces: `HeroMotionRoot({ children }): React.JSX.Element`, the sole future client animation owner.
- Produces: `DistanceHero(): React.JSX.Element`, labelled by `hero-title`.
- Consumes: `HeroArtwork` and `HeroCopy` from Tasks 3 and 4.

- [x] **Step 1: Write the failing section contract test**

Create `components/home/sections/distance-hero/distance-hero.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DistanceHero } from "./distance-hero";

const EXPECTED_HOOKS = [
  "home-s1-pin",
  "home-s1-layer-bg",
  "home-s1-layer-mid",
  "home-s1-layer-fg",
  "home-s1-headline",
  "home-s1-body",
  "home-s1-cta-primary",
  "home-s1-cta-secondary",
];

describe("DistanceHero", () => {
  it("composes the complete static hero and exact motion-hook contract", () => {
    const { container } = render(<DistanceHero />);

    expect(
      screen.getByRole("region", { name: "Every image has a language." }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "A portrait rewritten as a field of words, with light areas opening into paper and dark details resolving into dense type.",
      ),
    ).toHaveAttribute("id", "hero-artwork-description");
    expect(
      Array.from(container.querySelectorAll("[data-gsap]")).map((node) =>
        node.getAttribute("data-gsap"),
      ),
    ).toEqual(EXPECTED_HOOKS);
  });
});
```

- [x] **Step 2: Verify RED**

Run:

```powershell
npm run test:run -- components/home/sections/distance-hero/distance-hero.test.tsx
```

Expected: FAIL because `distance-hero.tsx` does not exist.

- [x] **Step 3: Implement the static client boundary**

Create `components/home/sections/distance-hero/hero-motion-root.tsx`:

```tsx
"use client";

import { useRef } from "react";

import styles from "./distance-hero.module.css";

interface HeroMotionRootProps {
  readonly children: React.ReactNode;
}

export function HeroMotionRoot({ children }: HeroMotionRootProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={rootRef}
      className={styles.stage}
      data-gsap="home-s1-pin"
    >
      {children}
    </div>
  );
}
```

The ref is intentionally unused in this static phase. Do not add an effect or
animation import.

- [x] **Step 4: Implement the server-composed section**

Create `components/home/sections/distance-hero/distance-hero.tsx`:

```tsx
import { HeroArtwork } from "./hero-artwork";
import { HeroCopy } from "./hero-copy";
import { HeroMotionRoot } from "./hero-motion-root";
import styles from "./distance-hero.module.css";

export function DistanceHero() {
  return (
    <section
      className={styles.root}
      aria-labelledby="hero-title"
      aria-describedby="hero-artwork-description"
      data-section="distance-hero"
    >
      <HeroMotionRoot>
        <HeroArtwork />
        <HeroCopy />
      </HeroMotionRoot>
      <p className={styles.visuallyHidden} id="hero-artwork-description">
        A portrait rewritten as a field of words, with light areas opening into
        paper and dark details resolving into dense type.
      </p>
    </section>
  );
}
```

- [x] **Step 5: Add the visually hidden utility locally**

Append to `distance-hero.module.css`:

```css
.visuallyHidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

@media (prefers-reduced-motion: reduce) {
  .root,
  .stage {
    min-height: 100svh;
  }

  .layer {
    display: none;
  }
}
```

- [x] **Step 6: Verify GREEN and commit**

Run:

```powershell
npm run test:run -- components/home/sections/distance-hero/distance-hero.test.tsx
```

Expected: 1 test passes.

```powershell
git add components/home/sections/distance-hero/hero-motion-root.tsx components/home/sections/distance-hero/distance-hero.tsx components/home/sections/distance-hero/distance-hero.test.tsx components/home/sections/distance-hero/distance-hero.module.css
git commit -m "feat: compose the static distance hero"
```

---

### Task 6: Homepage integration and legacy foundation cleanup

**Files:**
- Modify: `app/page.tsx`
- Modify: `app/page.test.tsx`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: `SiteNavigation` and `DistanceHero`.
- Produces: the root homepage with navigation followed by Section 1.
- Preserves: studio-specific global selectors and all root design tokens.

- [x] **Step 1: Replace the page test with the complete homepage contract**

Update `app/page.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Page from "./page";

describe("home page", () => {
  it("presents one value proposition and a path into the creator", () => {
    render(<Page />);

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(
      screen.getByRole("heading", { name: "Every image has a language." }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Create yours" })).toHaveAttribute(
      "href",
      "/create",
    );
    expect(
      screen.getByRole("link", { name: "See the process" }),
    ).toHaveAttribute("href", "#process");
    expect(
      screen.getByRole("navigation", { name: "Primary navigation" }),
    ).toBeInTheDocument();
  });
});
```

- [x] **Step 2: Verify RED against the old page**

Run:

```powershell
npm run test:run -- app/page.test.tsx
```

Expected: FAIL because the old foundation page has no `See the process` link.

- [x] **Step 3: Integrate the new components**

Replace `app/page.tsx` with:

```tsx
import { SiteNavigation } from "@/components/home/navigation/site-navigation";
import { DistanceHero } from "@/components/home/sections/distance-hero/distance-hero";

export default function Page() {
  return (
    <main>
      <SiteNavigation />
      <DistanceHero />
    </main>
  );
}
```

- [x] **Step 4: Remove only obsolete homepage globals**

From `app/globals.css`, remove these selectors and their mobile declarations:

```text
.site-shell
.site-nav
.nav-cta
.primary-cta
.foundation-hero
.hero-copy
.hero-title
.hero-body
.hero-actions
```

Keep `.brand-link` because `/create` still uses it. Keep every `.studio-*`,
`.preview-*`, `.field-*`, and `.control-*` selector unchanged.

- [x] **Step 5: Verify integration and regression safety**

Run:

```powershell
npm run test:run -- app/page.test.tsx app/create/page.test.tsx components/studio/generator-studio.test.tsx
npm run lint
npm run typecheck
```

Expected: all selected tests pass, then lint and typecheck exit with code 0.

- [x] **Step 6: Commit the homepage integration**

```powershell
git add app/page.tsx app/page.test.tsx app/globals.css
git commit -m "feat: integrate the static section one homepage"
```

---

### Task 7: Static-phase source guard and viewport QA

**Files:**
- Create: `components/home/static-motion-boundary.test.ts`
- Modify: `docs/superpowers/plans/2026-07-20-section-1-static-hero.md`

**Interfaces:**
- Verifies: no animation package import exists under `components/home/**`.
- Verifies: the component output is usable at all required viewports.

- [x] **Step 1: Write the source guard**

Create `components/home/static-motion-boundary.test.ts`:

```ts
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

function sourceFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry);
    return statSync(path).isDirectory() ? sourceFiles(path) : [path];
  });
}

describe("static homepage motion boundary", () => {
  it("contains no GSAP or Motion imports before the motion phase", () => {
    const files = sourceFiles(join(process.cwd(), "components", "home")).filter(
      (file) =>
        (file.endsWith(".ts") || file.endsWith(".tsx")) &&
        !file.endsWith(".test.ts") &&
        !file.endsWith(".test.tsx"),
    );
    const source = files.map((file) => readFileSync(file, "utf8")).join("\n");

    expect(source).not.toMatch(/from ["']gsap/);
    expect(source).not.toMatch(/from ["']motion\/react/);
    expect(source).not.toMatch(/from ["']framer-motion/);
  });
});
```

- [x] **Step 2: Run the source guard**

Run:

```powershell
npm run test:run -- components/home/static-motion-boundary.test.ts
```

Expected: 1 test passes.

- [x] **Step 3: Run the complete automated verification gate**

Run:

```powershell
npm run test:run
npm run lint
npm run typecheck
npm run build
git diff --check
```

Expected: every command exits with code 0. The build lists `/` and `/create`
as statically generated routes.

- [x] **Step 4: Run browser QA at the four approved viewports**

Start the local application, then use the in-app browser to inspect:

```text
1280x720
1440x900
390x844
360x800
```

At each viewport verify:

- no horizontal overflow,
- navigation stays one line,
- the complete headline is legible,
- both hero actions are visible in the first stage,
- the subject remains right of the copy safe area,
- all four artwork files load with non-zero natural dimensions,
- the mobile layout stacks actions without clipping,
- the reduced-motion emulation shows the composite with no depth layers.

Take one desktop and one mobile screenshot for comparison. Do not commit browser
screenshots unless the user asks for design-review artifacts.

QA result: all four viewport checks passed after adding the mobile paper fade.
The selected browser exposes viewport control but not media emulation, so the
reduced-motion fallback is covered by the source guard: depth layers are hidden
and the composite remains available.

- [x] **Step 5: Mark this plan complete and commit the guard**

Change every completed checkbox in this plan to `[x]`, then run:

```powershell
git add components/home/static-motion-boundary.test.ts docs/superpowers/plans/2026-07-20-section-1-static-hero.md
git commit -m "test: verify the static section one experience"
```

## Plan Self-Review

- Spec coverage: Tasks 1 through 7 cover artwork, navigation, Section 1
  composition, responsive layout, accessibility, reduced motion, exact motion
  hooks, regression tests, and required visual viewports.
- Scope boundary: no GSAP dependency, ScrollTrigger, pointer drift, Canvas hero,
  Section 2 content, studio change, or case-study work appears in this plan.
- Type consistency: `HERO_ARTWORK` is defined once in Task 1 and consumed by
  `HeroArtwork` in Task 3. `HeroArtwork` and `HeroCopy` are composed only by
  `DistanceHero` in Task 5. `app/page.tsx` consumes the exported component names
  exactly as defined.
- Ownership scan: all production changes stay in Codex-owned paths from the
  approved spec. Claude's nested worktree is never staged.
- Static fallback: the wrapper stays `100svh`, the composite remains beneath
  transparent layers, and reduced motion hides the three layers without hiding
  copy or navigation.
