# IZA BLANK Homepage Completion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task (linear execution, per explicit user instruction — no subagent dispatch). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Complete the IZA BLANK homepage narrative — Sections 2-5, the footer, and a site-wide cursor accent — so `/` tells the full four-beat story (blank -> molded -> painted -> unboxed) and hands off into a real (if minimal) `/studio` route. This finishes everything in `docs/superpowers/specs/2026-07-21-iza-blank-site-design.md` section 4's table except the 3D generator itself, which remains a separate future plan.

**Architecture:** Each section is a self-contained directory under `components/home/sections/<name>/` (component + CSS module + motion hook + tests), following the exact pattern established by `the-blank/` in the prior plan. The global cursor accent lives outside `components/home` (it's cross-page chrome) in `components/global/cursor-blob.tsx`, mounted once from `app/layout.tsx`. `app/studio/page.tsx` is a minimal, honest placeholder route (not a fake finished product) so Section 5's CTA has a real destination.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, GSAP core + `ScrollTrigger`, `MorphSVGPlugin`, `Draggable`, `ScrambleTextPlugin` (all confirmed 100% free — GSAP has no paid tier as of Webflow's acquisition, verified directly against gsap.com/pricing during this planning session), CSS Modules, Vitest + Testing Library + jsdom.

## Global Constraints

- GSAP only for motion (no Motion/framer-motion).
- One non-repeating GSAP signature technique per section — this plan uses MorphSVGPlugin (S2), Draggable (S3), ScrambleTextPlugin (S4), and a GSAP timeline box-opening reveal (S5), none of which repeat Nav's clip-path+elastic-tween indicator or S1's idle scale/rotate breathing from the prior plan.
- `data-gsap="<page>-<section>-<element>"` naming convention.
- Every motion hook branches on `prefersReducedMotion()` (from `lib/motion.ts`, already built) and sets final values immediately when true.
- Any element wrapping accessible content animates with plain `opacity`, never `autoAlpha`.
- Assets: per the user's explicit direction this session, every visual is either a hand-authored SVG shape (built directly in this plan's code, not sourced from stock/AI) or left as neutral flat color / empty space where a true 3D-engine render would eventually go. No photography, no AI-generated imagery, anywhere.
- Headline copy is taken verbatim from the site design spec section 6: "CHOOSE A MOLD" (S2), "PICK UP THE PAINT" (S3), "NO TWO ALIKE" (S4), "OPEN YOUR BOX" (S5 CTA).
- `/studio` is a real route that must not 404 — but it is explicitly a placeholder in this plan, not the 3D generator (that's future work).

## Risk flagged before execution

`MorphSVGPlugin`'s exact npm import path (`gsap/MorphSVGPlugin`, matching the pattern already used by other bonus plugins like `gsap/ScrollTrigger`) is inferred from GSAP's well-documented 2025 restructuring, not independently re-verified against a live install in this repo. Task 1's own RED step will surface immediately if the import path is wrong (a different failure than the expected one) — if that happens, the fix is to correct the import path and re-run, not a plan-level problem.

---

## Task 1: Section 2 — "How It Molds" (MorphSVGPlugin cycle)

**Files:**
- Create: `components/home/sections/how-it-molds/how-it-molds.tsx`
- Create: `components/home/sections/how-it-molds/how-it-molds.module.css`
- Create: `components/home/sections/how-it-molds/how-it-molds-motion.ts`
- Create: `components/home/sections/how-it-molds/how-it-molds-motion.test.tsx`
- Create: `components/home/sections/how-it-molds/how-it-molds.test.tsx`

**Interfaces:**
- Consumes: `prefersReducedMotion` from `@/lib/motion`.
- Produces: `HowItMolds` component — consumed by Task 7 (`app/page.tsx`).

- [ ] **Step 1: Write the failing motion test**

Create `components/home/sections/how-it-molds/how-it-molds-motion.test.tsx`:

```tsx
import { render } from "@testing-library/react";
import { useRef } from "react";
import gsap from "gsap";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ARCHETYPES, useHowItMoldsMotion } from "./how-it-molds-motion";

function Fixture() {
  const rootRef = useRef<HTMLElement>(null);
  useHowItMoldsMotion(rootRef);

  return (
    <section ref={rootRef} data-gsap="home-s2-root">
      <h2 data-gsap="home-s2-heading">Choose a mold.</h2>
      <p data-gsap="home-s2-subhead">Four base proportions. Infinite variations from each one.</p>
      <span data-gsap="home-s2-label">{ARCHETYPES[0].name}</span>
      <svg role="img" aria-label="A cycling preview of the four mold shapes">
        <path data-gsap="home-s2-shape" d={ARCHETYPES[0].path} />
      </svg>
    </section>
  );
}

describe("ARCHETYPES", () => {
  it("has exactly 4 named silhouettes, each with a non-empty path", () => {
    expect(ARCHETYPES).toHaveLength(4);
    expect(ARCHETYPES.map((archetype) => archetype.name)).toEqual([
      "Chibi",
      "Slender",
      "Chunky",
      "Blob",
    ]);
    ARCHETYPES.forEach((archetype) => {
      expect(archetype.path.length).toBeGreaterThan(10);
    });
  });
});

describe("useHowItMoldsMotion", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sets the label to the final archetype under reduced motion", () => {
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true }));
    vi.stubGlobal(
      "IntersectionObserver",
      vi.fn().mockImplementation(() => ({ observe: vi.fn(), disconnect: vi.fn() })),
    );

    const { getByText } = render(<Fixture />);

    expect(getByText(ARCHETYPES[ARCHETYPES.length - 1].name)).toBeInTheDocument();
  });

  it("calls ctx.revert exactly once per unmount", () => {
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true }));
    const revertSpy = vi.fn();
    const contextSpy = vi
      .spyOn(gsap, "context")
      .mockImplementation((func) => {
        func?.({} as never);
        return { revert: revertSpy } as unknown as ReturnType<typeof gsap.context>;
      });

    const { unmount } = render(<Fixture />);
    unmount();

    expect(revertSpy).toHaveBeenCalledTimes(1);
    contextSpy.mockRestore();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run components/home/sections/how-it-molds/how-it-molds-motion.test.tsx`
Expected: FAIL with "Cannot find module './how-it-molds-motion'"

- [ ] **Step 3: Write the motion hook**

Create `components/home/sections/how-it-molds/how-it-molds-motion.ts`:

```ts
"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";

import { prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger, MorphSVGPlugin);

export interface Archetype {
  readonly name: string;
  readonly path: string;
}

export const ARCHETYPES: readonly Archetype[] = [
  {
    name: "Chibi",
    path: "M100 10 C 40 10 25 35 30 55 C 15 55 10 75 25 85 C 15 110 15 170 45 200 C 75 225 125 225 155 200 C 185 170 185 110 175 85 C 190 75 185 55 170 55 C 175 35 160 10 100 10 Z",
  },
  {
    name: "Slender",
    path: "M100 15 C 75 15 65 30 68 45 C 55 50 50 65 60 75 C 50 90 50 220 75 245 C 85 250 115 250 125 245 C 150 220 150 90 140 75 C 150 65 145 50 132 45 C 135 30 125 15 100 15 Z",
  },
  {
    name: "Chunky",
    path: "M60 20 C 45 20 40 35 45 45 C 30 45 25 60 35 70 C 25 75 25 195 35 210 C 45 240 155 240 165 210 C 175 195 175 75 165 70 C 175 60 170 45 155 45 C 160 35 155 20 140 20 Z",
  },
  {
    name: "Blob",
    path: "M100 15 C 150 15 170 55 168 100 C 166 140 180 160 165 195 C 150 235 130 245 100 245 C 70 245 50 235 35 195 C 20 160 34 140 32 100 C 30 55 50 15 100 15 Z",
  },
];

const HOOK = {
  shape: '[data-gsap="home-s2-shape"]',
  label: '[data-gsap="home-s2-label"]',
} as const;

export function useHowItMoldsMotion(rootRef: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return;
    }

    const shape = root.querySelector<SVGPathElement>(HOOK.shape);
    const label = root.querySelector<HTMLElement>(HOOK.label);
    const last = ARCHETYPES[ARCHETYPES.length - 1];

    if (prefersReducedMotion()) {
      if (shape) {
        shape.setAttribute("d", last.path);
      }
      if (label) {
        label.textContent = last.name;
      }
      return;
    }

    const ctx = gsap.context(() => {
      const trigger = ScrollTrigger.create({
        trigger: root,
        start: "top 70%",
        once: true,
        onEnter: () => {
          if (!shape || !label) {
            return;
          }

          const timeline = gsap.timeline();
          ARCHETYPES.slice(1).forEach((archetype) => {
            timeline
              .to(shape, { duration: 0.8, morphSVG: archetype.path, ease: "power2.inOut" })
              .call(() => {
                label.textContent = archetype.name;
              });
          });
        },
      });

      return () => trigger.kill();
    }, root);

    return () => ctx.revert();
  }, [rootRef]);
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run components/home/sections/how-it-molds/how-it-molds-motion.test.tsx`
Expected: PASS (4 tests). If the `gsap/MorphSVGPlugin` import fails to resolve, correct the import path (check `node_modules/gsap` for the actual export location) and re-run before proceeding.

- [ ] **Step 5: Write the failing component test**

Create `components/home/sections/how-it-molds/how-it-molds.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { HowItMolds } from "./how-it-molds";

describe("HowItMolds", () => {
  it("renders the heading, subhead, starting label, and the cycling shape", () => {
    const { container } = render(<HowItMolds />);

    expect(
      screen.getByRole("heading", { level: 2, name: "Choose a mold." }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Four base proportions. Infinite variations from each one."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "A cycling preview of the four mold shapes" }),
    ).toBeInTheDocument();

    expect(
      Array.from(container.querySelectorAll("[data-gsap]")).map((node) =>
        node.getAttribute("data-gsap"),
      ),
    ).toEqual(["home-s2-root", "home-s2-heading", "home-s2-subhead", "home-s2-label", "home-s2-shape"]);
  });
});
```

- [ ] **Step 6: Run test to verify it fails**

Run: `npx vitest run components/home/sections/how-it-molds/how-it-molds.test.tsx`
Expected: FAIL with "Cannot find module './how-it-molds'"

- [ ] **Step 7: Write the component**

Create `components/home/sections/how-it-molds/how-it-molds.tsx`:

```tsx
"use client";

import { useRef } from "react";

import { ARCHETYPES, useHowItMoldsMotion } from "./how-it-molds-motion";
import styles from "./how-it-molds.module.css";

export function HowItMolds() {
  const rootRef = useRef<HTMLElement>(null);
  useHowItMoldsMotion(rootRef);

  return (
    <section
      ref={rootRef}
      id="mold"
      className={styles.stage}
      data-gsap="home-s2-root"
    >
      <div className={styles.copy}>
        <h2 className={styles.heading} data-gsap="home-s2-heading">
          Choose a mold.
        </h2>
        <p className={styles.subhead} data-gsap="home-s2-subhead">
          Four base proportions. Infinite variations from each one.
        </p>
        <span className={styles.label} data-gsap="home-s2-label">
          {ARCHETYPES[0].name}
        </span>
      </div>
      <svg
        className={styles.shapeSvg}
        viewBox="0 0 200 260"
        role="img"
        aria-label="A cycling preview of the four mold shapes"
      >
        <path data-gsap="home-s2-shape" d={ARCHETYPES[0].path} />
      </svg>
    </section>
  );
}
```

- [ ] **Step 8: Write the CSS**

Create `components/home/sections/how-it-molds/how-it-molds.module.css`:

```css
.stage {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  align-items: center;
  gap: clamp(24px, 4vw, 64px);
  width: min(100%, 1440px);
  min-height: 100dvh;
  margin-inline: auto;
  padding-inline: 20px;
}

.copy {
  display: grid;
  gap: 20px;
  max-width: 40ch;
}

.heading {
  margin: 0;
  font-family: var(--font-cabinet-grotesk), var(--font-switzer), Arial, sans-serif;
  font-size: clamp(2.25rem, 5vw, 4rem);
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.02;
}

.subhead {
  margin: 0;
  color: var(--ink-soft);
  font-size: clamp(1rem, 1.4vw, 1.2rem);
  line-height: 1.55;
}

.label {
  font-family: var(--font-azeret-mono), monospace;
  font-size: 0.8rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--signal);
}

.shapeSvg {
  justify-self: center;
  width: min(100%, 380px);
  height: auto;
  fill: var(--line);
}

@media (max-width: 767px) {
  .stage {
    grid-template-columns: minmax(0, 1fr);
  }

  .shapeSvg {
    order: -1;
    width: min(60%, 240px);
  }
}
```

- [ ] **Step 9: Run test to verify it passes**

Run: `npx vitest run components/home/sections/how-it-molds`
Expected: PASS (6 tests total across both files)

- [ ] **Step 10: Commit**

```bash
git add components/home/sections/how-it-molds
git commit -m "feat: build the How It Molds section with a MorphSVG archetype cycle"
```

---

## Task 2: Section 3 — "Then It's Painted" (Draggable paint reveal)

**Files:**
- Create: `components/home/sections/then-its-painted/then-its-painted.tsx`
- Create: `components/home/sections/then-its-painted/then-its-painted.module.css`
- Create: `components/home/sections/then-its-painted/then-its-painted-motion.ts`
- Create: `components/home/sections/then-its-painted/then-its-painted-motion.test.tsx`
- Create: `components/home/sections/then-its-painted/then-its-painted.test.tsx`

**Interfaces:**
- Consumes: `prefersReducedMotion` from `@/lib/motion`.
- Produces: `ThenItsPainted` component — consumed by Task 7.

- [ ] **Step 1: Write the failing motion test**

Create `components/home/sections/then-its-painted/then-its-painted-motion.test.tsx`:

```tsx
import { render } from "@testing-library/react";
import { useRef } from "react";
import gsap from "gsap";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useThenItsPaintedMotion } from "./then-its-painted-motion";

function Fixture() {
  const rootRef = useRef<HTMLElement>(null);
  useThenItsPaintedMotion(rootRef);

  return (
    <section ref={rootRef} data-gsap="home-s3-root">
      <h2 data-gsap="home-s3-heading">Pick up the paint.</h2>
      <svg role="img" aria-label="A blank figure waiting to be painted">
        <path data-gsap="home-s3-fill" d="M0 0" style={{ clipPath: "circle(0% at 50% 50%)" }} />
      </svg>
      <span data-gsap="home-s3-swatch" />
    </section>
  );
}

describe("useThenItsPaintedMotion", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("reveals the fill immediately under reduced motion", () => {
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true }));

    const { container } = render(<Fixture />);
    const fill = container.querySelector('[data-gsap="home-s3-fill"]') as HTMLElement;

    expect(fill).toHaveStyle({ clipPath: "circle(150% at 50% 50%)" });
  });

  it("calls ctx.revert exactly once per unmount", () => {
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true }));
    const revertSpy = vi.fn();
    const contextSpy = vi
      .spyOn(gsap, "context")
      .mockImplementation((func) => {
        func?.({} as never);
        return { revert: revertSpy } as unknown as ReturnType<typeof gsap.context>;
      });

    const { unmount } = render(<Fixture />);
    unmount();

    expect(revertSpy).toHaveBeenCalledTimes(1);
    contextSpy.mockRestore();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run components/home/sections/then-its-painted/then-its-painted-motion.test.tsx`
Expected: FAIL with "Cannot find module './then-its-painted-motion'"

- [ ] **Step 3: Write the motion hook**

Create `components/home/sections/then-its-painted/then-its-painted-motion.ts`:

```ts
"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { Draggable } from "gsap/Draggable";

import { prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(Draggable);

const HOOK = {
  fill: '[data-gsap="home-s3-fill"]',
  swatch: '[data-gsap="home-s3-swatch"]',
} as const;

export function useThenItsPaintedMotion(rootRef: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return;
    }

    const fill = root.querySelector<HTMLElement>(HOOK.fill);
    const swatch = root.querySelector<HTMLElement>(HOOK.swatch);
    const reduced = prefersReducedMotion();

    const reveal = () => {
      if (!fill) {
        return;
      }
      if (reduced) {
        gsap.set(fill, { clipPath: "circle(150% at 50% 50%)" });
        return;
      }
      gsap.to(fill, { clipPath: "circle(150% at 50% 50%)", duration: 0.9, ease: "power2.out" });
    };

    if (reduced) {
      reveal();
      return;
    }

    let draggableInstance: Draggable[] | undefined;

    const ctx = gsap.context(() => {
      if (!swatch) {
        return;
      }

      draggableInstance = Draggable.create(swatch, {
        type: "x,y",
        bounds: root,
        inertia: false,
        onRelease() {
          const swatchBox = swatch.getBoundingClientRect();
          const fillBox = fill?.getBoundingClientRect();
          if (!fillBox) {
            return;
          }
          const overlapsX = swatchBox.left < fillBox.right && swatchBox.right > fillBox.left;
          const overlapsY = swatchBox.top < fillBox.bottom && swatchBox.bottom > fillBox.top;
          if (overlapsX && overlapsY) {
            reveal();
          } else {
            gsap.to(swatch, { x: 0, y: 0, duration: 0.4, ease: "back.out(1.7)" });
          }
        },
      });
    }, root);

    return () => {
      ctx.revert();
      draggableInstance?.forEach((instance) => instance.kill());
    };
  }, [rootRef]);
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run components/home/sections/then-its-painted/then-its-painted-motion.test.tsx`
Expected: PASS (2 tests). If `gsap/Draggable` fails to resolve, correct the import path and re-run.

- [ ] **Step 5: Write the failing component test**

Create `components/home/sections/then-its-painted/then-its-painted.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ThenItsPainted } from "./then-its-painted";

describe("ThenItsPainted", () => {
  it("renders the heading, the blank shape, and a draggable swatch", () => {
    const { container } = render(<ThenItsPainted />);

    expect(
      screen.getByRole("heading", { level: 2, name: "Pick up the paint." }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "A blank figure waiting to be painted" }),
    ).toBeInTheDocument();

    expect(
      Array.from(container.querySelectorAll("[data-gsap]")).map((node) =>
        node.getAttribute("data-gsap"),
      ),
    ).toEqual([
      "home-s3-root",
      "home-s3-heading",
      "home-s3-subhead",
      "home-s3-shape",
      "home-s3-fill",
      "home-s3-swatch",
    ]);
  });
});
```

- [ ] **Step 6: Run test to verify it fails**

Run: `npx vitest run components/home/sections/then-its-painted/then-its-painted.test.tsx`
Expected: FAIL with "Cannot find module './then-its-painted'"

- [ ] **Step 7: Write the component**

Create `components/home/sections/then-its-painted/then-its-painted.tsx`:

```tsx
"use client";

import { useRef } from "react";

import { useThenItsPaintedMotion } from "./then-its-painted-motion";
import styles from "./then-its-painted.module.css";

const BLOB_PATH =
  "M100 15 C 150 15 170 55 168 100 C 166 140 180 160 165 195 C 150 235 130 245 100 245 C 70 245 50 235 35 195 C 20 160 34 140 32 100 C 30 55 50 15 100 15 Z";

export function ThenItsPainted() {
  const rootRef = useRef<HTMLElement>(null);
  useThenItsPaintedMotion(rootRef);

  return (
    <section
      ref={rootRef}
      id="paint"
      className={styles.stage}
      data-gsap="home-s3-root"
    >
      <div className={styles.copy}>
        <h2 className={styles.heading} data-gsap="home-s3-heading">
          Pick up the paint.
        </h2>
        <p className={styles.subhead} data-gsap="home-s3-subhead">
          Drag the drop onto the blank. Every color is yours to choose in the studio.
        </p>
      </div>
      <div className={styles.canvas}>
        <svg
          className={styles.shapeSvg}
          viewBox="0 0 200 260"
          role="img"
          aria-label="A blank figure waiting to be painted"
        >
          <path data-gsap="home-s3-shape" d={BLOB_PATH} className={styles.shapeOutline} />
          <path
            data-gsap="home-s3-fill"
            d={BLOB_PATH}
            className={styles.shapeFill}
            style={{ clipPath: "circle(0% at 50% 50%)" }}
          />
        </svg>
        <span
          className={styles.swatch}
          data-gsap="home-s3-swatch"
          role="button"
          aria-label="Drag this paint drop onto the blank figure"
          tabIndex={0}
        />
      </div>
    </section>
  );
}
```

- [ ] **Step 8: Write the CSS**

Create `components/home/sections/then-its-painted/then-its-painted.module.css`:

```css
.stage {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  align-items: center;
  gap: clamp(24px, 4vw, 64px);
  width: min(100%, 1440px);
  min-height: 100dvh;
  margin-inline: auto;
  padding-inline: 20px;
}

.copy {
  display: grid;
  gap: 20px;
  max-width: 40ch;
}

.heading {
  margin: 0;
  font-family: var(--font-cabinet-grotesk), var(--font-switzer), Arial, sans-serif;
  font-size: clamp(2.25rem, 5vw, 4rem);
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.02;
}

.subhead {
  margin: 0;
  color: var(--ink-soft);
  font-size: clamp(1rem, 1.4vw, 1.2rem);
  line-height: 1.55;
}

.canvas {
  position: relative;
  justify-self: center;
  width: min(100%, 380px);
}

.shapeSvg {
  width: 100%;
  height: auto;
}

.shapeOutline {
  fill: var(--line);
}

.shapeFill {
  fill: var(--signal);
}

.swatch {
  position: absolute;
  top: -40px;
  right: -10px;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--signal);
  cursor: grab;
  touch-action: none;
}

.swatch:active {
  cursor: grabbing;
}

@media (max-width: 767px) {
  .stage {
    grid-template-columns: minmax(0, 1fr);
  }

  .canvas {
    order: -1;
    width: min(70%, 260px);
  }
}
```

- [ ] **Step 9: Run test to verify it passes**

Run: `npx vitest run components/home/sections/then-its-painted`
Expected: PASS (4 tests total across both files)

- [ ] **Step 10: Commit**

```bash
git add components/home/sections/then-its-painted
git commit -m "feat: build the Then It's Painted section with a draggable paint reveal"
```

---

## Task 3: Section 4 — "No Two Alike" (ScrambleText edition stamp)

**Files:**
- Create: `components/home/sections/no-two-alike/no-two-alike.tsx`
- Create: `components/home/sections/no-two-alike/no-two-alike.module.css`
- Create: `components/home/sections/no-two-alike/no-two-alike-motion.ts`
- Create: `components/home/sections/no-two-alike/no-two-alike-motion.test.tsx`
- Create: `components/home/sections/no-two-alike/no-two-alike.test.tsx`

**Interfaces:**
- Consumes: `prefersReducedMotion` from `@/lib/motion`.
- Produces: `NoTwoAlike` component — consumed by Task 7.

- [ ] **Step 1: Write the failing motion test**

Create `components/home/sections/no-two-alike/no-two-alike-motion.test.tsx`:

```tsx
import { render } from "@testing-library/react";
import { useRef } from "react";
import gsap from "gsap";
import { afterEach, describe, expect, it, vi } from "vitest";

import { EDITION_LABEL, useNoTwoAlikeMotion } from "./no-two-alike-motion";

function Fixture() {
  const rootRef = useRef<HTMLElement>(null);
  useNoTwoAlikeMotion(rootRef);

  return (
    <section ref={rootRef} data-gsap="home-s4-root">
      <h2 data-gsap="home-s4-heading">No two alike.</h2>
      <span data-gsap="home-s4-number">No. 000000</span>
    </section>
  );
}

describe("useNoTwoAlikeMotion", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sets the number straight to the edition label under reduced motion", () => {
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true }));
    vi.stubGlobal(
      "IntersectionObserver",
      vi.fn().mockImplementation(() => ({ observe: vi.fn(), disconnect: vi.fn() })),
    );

    const { getByText } = render(<Fixture />);

    expect(getByText(EDITION_LABEL)).toBeInTheDocument();
  });

  it("calls ctx.revert exactly once per unmount", () => {
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true }));
    const revertSpy = vi.fn();
    const contextSpy = vi
      .spyOn(gsap, "context")
      .mockImplementation((func) => {
        func?.({} as never);
        return { revert: revertSpy } as unknown as ReturnType<typeof gsap.context>;
      });

    const { unmount } = render(<Fixture />);
    unmount();

    expect(revertSpy).toHaveBeenCalledTimes(1);
    contextSpy.mockRestore();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run components/home/sections/no-two-alike/no-two-alike-motion.test.tsx`
Expected: FAIL with "Cannot find module './no-two-alike-motion'"

- [ ] **Step 3: Write the motion hook**

Create `components/home/sections/no-two-alike/no-two-alike-motion.ts`:

```ts
"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";

import { prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin);

export const EDITION_LABEL = "No. 000427";

const HOOK = {
  number: '[data-gsap="home-s4-number"]',
} as const;

export function useNoTwoAlikeMotion(rootRef: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return;
    }

    const number = root.querySelector<HTMLElement>(HOOK.number);

    if (prefersReducedMotion()) {
      if (number) {
        number.textContent = EDITION_LABEL;
      }
      return;
    }

    const ctx = gsap.context(() => {
      const trigger = ScrollTrigger.create({
        trigger: root,
        start: "top 70%",
        once: true,
        onEnter: () => {
          if (!number) {
            return;
          }
          gsap.to(number, {
            duration: 1.2,
            scrambleText: { text: EDITION_LABEL, chars: "0123456789", speed: 0.3 },
          });
        },
      });

      return () => trigger.kill();
    }, root);

    return () => ctx.revert();
  }, [rootRef]);
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run components/home/sections/no-two-alike/no-two-alike-motion.test.tsx`
Expected: PASS (2 tests). If `gsap/ScrambleTextPlugin` fails to resolve, correct the import path and re-run.

- [ ] **Step 5: Write the failing component test**

Create `components/home/sections/no-two-alike/no-two-alike.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { NoTwoAlike } from "./no-two-alike";

describe("NoTwoAlike", () => {
  it("renders the heading, subhead, and a starting edition number", () => {
    const { container } = render(<NoTwoAlike />);

    expect(
      screen.getByRole("heading", { level: 2, name: "No two alike." }),
    ).toBeInTheDocument();
    expect(screen.getByText("No. 000000")).toBeInTheDocument();

    expect(
      Array.from(container.querySelectorAll("[data-gsap]")).map((node) =>
        node.getAttribute("data-gsap"),
      ),
    ).toEqual(["home-s4-root", "home-s4-heading", "home-s4-subhead", "home-s4-number"]);
  });
});
```

- [ ] **Step 6: Run test to verify it fails**

Run: `npx vitest run components/home/sections/no-two-alike/no-two-alike.test.tsx`
Expected: FAIL with "Cannot find module './no-two-alike'"

- [ ] **Step 7: Write the component**

Create `components/home/sections/no-two-alike/no-two-alike.tsx`:

```tsx
"use client";

import { useRef } from "react";

import { useNoTwoAlikeMotion } from "./no-two-alike-motion";
import styles from "./no-two-alike.module.css";

export function NoTwoAlike() {
  const rootRef = useRef<HTMLElement>(null);
  useNoTwoAlikeMotion(rootRef);

  return (
    <section
      ref={rootRef}
      id="rarity"
      className={styles.stage}
      data-gsap="home-s4-root"
    >
      <h2 className={styles.heading} data-gsap="home-s4-heading">
        No two alike.
      </h2>
      <p className={styles.subhead} data-gsap="home-s4-subhead">
        Every figure gets its own edition number the moment you make it.
      </p>
      <span className={styles.number} data-gsap="home-s4-number">
        No. 000000
      </span>
    </section>
  );
}
```

- [ ] **Step 8: Write the CSS**

Create `components/home/sections/no-two-alike/no-two-alike.module.css`:

```css
.stage {
  display: grid;
  place-items: center;
  gap: 16px;
  width: min(100%, 1440px);
  min-height: 60dvh;
  margin-inline: auto;
  padding-inline: 20px;
  text-align: center;
}

.heading {
  margin: 0;
  font-family: var(--font-cabinet-grotesk), var(--font-switzer), Arial, sans-serif;
  font-size: clamp(2.25rem, 5vw, 4rem);
  font-weight: 700;
  letter-spacing: -0.03em;
}

.subhead {
  margin: 0;
  max-width: 40ch;
  color: var(--ink-soft);
  font-size: clamp(1rem, 1.4vw, 1.2rem);
  line-height: 1.55;
}

.number {
  margin-top: 12px;
  font-family: var(--font-azeret-mono), monospace;
  font-size: clamp(1.25rem, 2vw, 1.75rem);
  letter-spacing: 0.08em;
  color: var(--signal);
}
```

- [ ] **Step 9: Run test to verify it passes**

Run: `npx vitest run components/home/sections/no-two-alike`
Expected: PASS (4 tests total across both files)

- [ ] **Step 10: Commit**

```bash
git add components/home/sections/no-two-alike
git commit -m "feat: build the No Two Alike section with a ScrambleText edition stamp"
```

---

## Task 4: Minimal `/studio` placeholder route

Section 5's CTA needs a real destination. The 3D generator itself is separate future work — this is an honest, minimal placeholder, not a fake finished product.

**Files:**
- Create: `app/studio/page.tsx`
- Create: `app/studio/page.test.tsx`

**Interfaces:**
- Produces: the `/studio` route — consumed by Task 5's CTA link.

- [ ] **Step 1: Write the failing test**

Create `app/studio/page.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Page from "./page";

describe("studio placeholder page", () => {
  it("honestly states the generator is still being built, with a way back home", () => {
    render(<Page />);

    expect(
      screen.getByRole("heading", { level: 1, name: "The generator is being molded." }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to IZA BLANK" })).toHaveAttribute(
      "href",
      "/",
    );
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run app/studio/page.test.tsx`
Expected: FAIL with "Cannot find module './page'"

- [ ] **Step 3: Write the page**

Create `app/studio/page.tsx`:

```tsx
import Link from "next/link";

export default function Page() {
  return (
    <main
      style={{
        display: "grid",
        placeItems: "center",
        gap: "16px",
        minHeight: "100dvh",
        textAlign: "center",
        padding: "20px",
      }}
    >
      <h1 style={{ margin: 0, fontSize: "clamp(2rem, 5vw, 3rem)" }}>
        The generator is being molded.
      </h1>
      <p style={{ margin: 0, maxWidth: "40ch", color: "var(--ink-soft)" }}>
        The 3D studio isn&rsquo;t open yet. Come back soon to mold, paint, and export your own
        figure.
      </p>
      <Link href="/">Back to IZA BLANK</Link>
    </main>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run app/studio/page.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add app/studio
git commit -m "feat: add an honest placeholder /studio route for the Section 5 CTA"
```

---

## Task 5: Section 5 — "Unbox It" (box-opening reveal + CTA)

**Files:**
- Create: `components/home/sections/unbox-it/unbox-it.tsx`
- Create: `components/home/sections/unbox-it/unbox-it.module.css`
- Create: `components/home/sections/unbox-it/unbox-it-motion.ts`
- Create: `components/home/sections/unbox-it/unbox-it-motion.test.tsx`
- Create: `components/home/sections/unbox-it/unbox-it.test.tsx`

**Interfaces:**
- Consumes: `prefersReducedMotion` from `@/lib/motion`. Links to `/studio` (Task 4).
- Produces: `UnboxIt` component — consumed by Task 7.

- [ ] **Step 1: Write the failing motion test**

Create `components/home/sections/unbox-it/unbox-it-motion.test.tsx`:

```tsx
import { render } from "@testing-library/react";
import { useRef } from "react";
import gsap from "gsap";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useUnboxItMotion } from "./unbox-it-motion";

function Fixture() {
  const rootRef = useRef<HTMLElement>(null);
  useUnboxItMotion(rootRef);

  return (
    <section ref={rootRef} data-gsap="home-s5-root">
      <h2 data-gsap="home-s5-heading">Unbox it.</h2>
      <div data-gsap="home-s5-flap-left" />
      <div data-gsap="home-s5-flap-right" />
      <a href="/studio" data-gsap="home-s5-cta">Open your box</a>
    </section>
  );
}

describe("useUnboxItMotion", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("rests the flaps open and the CTA visible under reduced motion", () => {
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true }));
    vi.stubGlobal(
      "IntersectionObserver",
      vi.fn().mockImplementation(() => ({ observe: vi.fn(), disconnect: vi.fn() })),
    );

    const { getByText } = render(<Fixture />);

    expect(getByText("Open your box")).toHaveStyle({ opacity: "1" });
  });

  it("calls ctx.revert exactly once per unmount", () => {
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true }));
    const revertSpy = vi.fn();
    const contextSpy = vi
      .spyOn(gsap, "context")
      .mockImplementation((func) => {
        func?.({} as never);
        return { revert: revertSpy } as unknown as ReturnType<typeof gsap.context>;
      });

    const { unmount } = render(<Fixture />);
    unmount();

    expect(revertSpy).toHaveBeenCalledTimes(1);
    contextSpy.mockRestore();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run components/home/sections/unbox-it/unbox-it-motion.test.tsx`
Expected: FAIL with "Cannot find module './unbox-it-motion'"

- [ ] **Step 3: Write the motion hook**

Create `components/home/sections/unbox-it/unbox-it-motion.ts`:

```ts
"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

const HOOK = {
  flapLeft: '[data-gsap="home-s5-flap-left"]',
  flapRight: '[data-gsap="home-s5-flap-right"]',
  cta: '[data-gsap="home-s5-cta"]',
} as const;

export function useUnboxItMotion(rootRef: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return;
    }

    const flapLeft = root.querySelector<HTMLElement>(HOOK.flapLeft);
    const flapRight = root.querySelector<HTMLElement>(HOOK.flapRight);
    const cta = root.querySelector<HTMLElement>(HOOK.cta);
    const targets = [flapLeft, flapRight].filter((node): node is HTMLElement => node !== null);

    if (prefersReducedMotion()) {
      gsap.set(targets, { rotateY: 0, opacity: 1 });
      if (cta) {
        gsap.set(cta, { opacity: 1, y: 0 });
      }
      return;
    }

    const ctx = gsap.context(() => {
      gsap.set(targets, { transformPerspective: 600 });

      const trigger = ScrollTrigger.create({
        trigger: root,
        start: "top 70%",
        once: true,
        onEnter: () => {
          const timeline = gsap.timeline();
          if (flapLeft) {
            timeline.to(flapLeft, { rotateY: -110, duration: 0.6, ease: "power2.inOut" }, 0);
          }
          if (flapRight) {
            timeline.to(flapRight, { rotateY: 110, duration: 0.6, ease: "power2.inOut" }, 0);
          }
          if (cta) {
            timeline.from(cta, { opacity: 0, y: 16, duration: 0.4 }, "-=0.2");
          }
        },
      });

      return () => trigger.kill();
    }, root);

    return () => ctx.revert();
  }, [rootRef]);
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run components/home/sections/unbox-it/unbox-it-motion.test.tsx`
Expected: PASS (2 tests)

- [ ] **Step 5: Write the failing component test**

Create `components/home/sections/unbox-it/unbox-it.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { UnboxIt } from "./unbox-it";

describe("UnboxIt", () => {
  it("renders the heading and a CTA into the studio", () => {
    const { container } = render(<UnboxIt />);

    expect(
      screen.getByRole("heading", { level: 2, name: "Unbox it." }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open your box" })).toHaveAttribute(
      "href",
      "/studio",
    );

    expect(
      Array.from(container.querySelectorAll("[data-gsap]")).map((node) =>
        node.getAttribute("data-gsap"),
      ),
    ).toEqual([
      "home-s5-root",
      "home-s5-heading",
      "home-s5-subhead",
      "home-s5-flap-left",
      "home-s5-flap-right",
      "home-s5-cta",
    ]);
  });
});
```

- [ ] **Step 6: Run test to verify it fails**

Run: `npx vitest run components/home/sections/unbox-it/unbox-it.test.tsx`
Expected: FAIL with "Cannot find module './unbox-it'"

- [ ] **Step 7: Write the component**

Create `components/home/sections/unbox-it/unbox-it.tsx`:

```tsx
"use client";

import Link from "next/link";
import { useRef } from "react";

import { useUnboxItMotion } from "./unbox-it-motion";
import styles from "./unbox-it.module.css";

export function UnboxIt() {
  const rootRef = useRef<HTMLElement>(null);
  useUnboxItMotion(rootRef);

  return (
    <section
      ref={rootRef}
      id="unbox"
      className={styles.stage}
      data-gsap="home-s5-root"
    >
      <h2 className={styles.heading} data-gsap="home-s5-heading">
        Unbox it.
      </h2>
      <p className={styles.subhead} data-gsap="home-s5-subhead">
        Every mold, every color, every export — yours in the studio.
      </p>
      <div className={styles.box}>
        <div className={styles.flapLeft} data-gsap="home-s5-flap-left" />
        <div className={styles.flapRight} data-gsap="home-s5-flap-right" />
      </div>
      <Link className={styles.cta} href="/studio" data-gsap="home-s5-cta">
        Open your box
      </Link>
    </section>
  );
}
```

- [ ] **Step 8: Write the CSS**

Create `components/home/sections/unbox-it/unbox-it.module.css`:

```css
.stage {
  display: grid;
  justify-items: center;
  gap: 20px;
  width: min(100%, 1440px);
  min-height: 80dvh;
  margin-inline: auto;
  padding-inline: 20px;
  padding-block: 64px;
  text-align: center;
}

.heading {
  margin: 0;
  font-family: var(--font-cabinet-grotesk), var(--font-switzer), Arial, sans-serif;
  font-size: clamp(2.25rem, 5vw, 4rem);
  font-weight: 700;
  letter-spacing: -0.03em;
}

.subhead {
  margin: 0;
  max-width: 40ch;
  color: var(--ink-soft);
  font-size: clamp(1rem, 1.4vw, 1.2rem);
  line-height: 1.55;
}

.box {
  position: relative;
  width: 160px;
  height: 100px;
  margin-block: 24px;
}

.flapLeft,
.flapRight {
  position: absolute;
  top: 0;
  width: 50%;
  height: 100%;
  background: var(--line);
}

.flapLeft {
  left: 0;
  border-radius: 8px 0 0 8px;
  transform-origin: left center;
}

.flapRight {
  right: 0;
  border-radius: 0 8px 8px 0;
  transform-origin: right center;
}

.cta {
  display: inline-flex;
  align-items: center;
  min-height: 48px;
  border-radius: var(--radius-control);
  background: var(--signal);
  color: var(--paper-raised);
  padding-inline: 24px;
  font-weight: 600;
  transition: background-color 160ms ease;
}

.cta:hover {
  background: var(--signal-hover);
}
```

- [ ] **Step 9: Run test to verify it passes**

Run: `npx vitest run components/home/sections/unbox-it`
Expected: PASS (4 tests total across both files)

- [ ] **Step 10: Commit**

```bash
git add components/home/sections/unbox-it
git commit -m "feat: build the Unbox It section with a box-opening reveal and studio CTA"
```

---

## Task 6: Footer

**Files:**
- Create: `components/home/footer/site-footer.tsx`
- Create: `components/home/footer/site-footer.module.css`
- Create: `components/home/footer/site-footer-motion.ts`
- Create: `components/home/footer/site-footer.test.tsx`

**Interfaces:**
- Consumes: `prefersReducedMotion` from `@/lib/motion`.
- Produces: `SiteFooter` component — consumed by Task 7.

- [ ] **Step 1: Write the failing component test**

Create `components/home/footer/site-footer.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi, afterEach } from "vitest";

import { SiteFooter } from "./site-footer";

describe("SiteFooter", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders the wordmark and a contentinfo landmark, visible under reduced motion", () => {
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true }));

    const { container } = render(<SiteFooter />);

    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    expect(screen.getByText("IZA BLANK")).toBeInTheDocument();
    expect(container.querySelector('[data-gsap="home-footer-root"]')).toHaveStyle({
      opacity: "1",
    });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run components/home/footer/site-footer.test.tsx`
Expected: FAIL with "Cannot find module './site-footer'"

- [ ] **Step 3: Write the motion hook**

Create `components/home/footer/site-footer-motion.ts`:

```ts
"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

export function useSiteFooterMotion(rootRef: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return;
    }

    if (prefersReducedMotion()) {
      gsap.set(root, { opacity: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.set(root, { opacity: 0 });
      const trigger = ScrollTrigger.create({
        trigger: root,
        start: "top 90%",
        once: true,
        onEnter: () => {
          gsap.to(root, { opacity: 1, duration: 0.6, ease: "power1.out" });
        },
      });

      return () => trigger.kill();
    }, root);

    return () => ctx.revert();
  }, [rootRef]);
}
```

- [ ] **Step 4: Write the component**

Create `components/home/footer/site-footer.tsx`:

```tsx
"use client";

import { useRef } from "react";

import { useSiteFooterMotion } from "./site-footer-motion";
import styles from "./site-footer.module.css";

export function SiteFooter() {
  const rootRef = useRef<HTMLElement>(null);
  useSiteFooterMotion(rootRef);

  return (
    <footer ref={rootRef} className={styles.root} data-gsap="home-footer-root">
      <span className={styles.mark}>IZA BLANK</span>
      <span className={styles.note}>Molded, painted, and exported in your browser.</span>
    </footer>
  );
}
```

- [ ] **Step 5: Write the CSS**

Create `components/home/footer/site-footer.module.css`:

```css
.root {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: min(calc(100% - 40px), 1440px);
  margin-inline: auto;
  padding-block: 32px;
  border-top: 1px solid var(--line);
  background: color-mix(in srgb, var(--ink) 4%, transparent);
  color: var(--ink-soft);
  font-size: 0.8rem;
}

.mark {
  font-family: var(--font-azeret-mono), monospace;
  letter-spacing: 0.08em;
}

.note {
  font-family: var(--font-switzer), Arial, sans-serif;
}
```

- [ ] **Step 6: Run test to verify it passes**

Run: `npx vitest run components/home/footer`
Expected: PASS (1 test)

- [ ] **Step 7: Commit**

```bash
git add components/home/footer
git commit -m "feat: add the site footer with a plain scroll-in fade"
```

---

## Task 7: Global cursor accent

Site-wide chrome (not homepage-only), so it lives outside `components/home` and mounts from the root layout so it persists on `/studio` too.

**Files:**
- Create: `components/global/cursor-blob.tsx`
- Create: `components/global/cursor-blob.module.css`
- Create: `components/global/cursor-blob.test.tsx`
- Modify: `app/layout.tsx`

**Interfaces:**
- Consumes: `prefersReducedMotion` from `@/lib/motion`.
- Produces: `CursorBlob` component — consumed by this task's own modification to `app/layout.tsx`.

- [ ] **Step 1: Write the failing test**

Create `components/global/cursor-blob.test.tsx`:

```tsx
import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CursorBlob } from "./cursor-blob";

describe("CursorBlob", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("is hidden from assistive tech and does not render when reduced motion is preferred", () => {
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true }));

    const { container } = render(<CursorBlob />);

    expect(container.querySelector('[data-gsap="global-cursor-blob"]')).toBeNull();
  });

  it("renders an aria-hidden dot when motion is allowed", () => {
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: false }));

    const { container } = render(<CursorBlob />);
    const dot = container.querySelector('[data-gsap="global-cursor-blob"]');

    expect(dot).not.toBeNull();
    expect(dot).toHaveAttribute("aria-hidden", "true");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run components/global/cursor-blob.test.tsx`
Expected: FAIL with "Cannot find module './cursor-blob'"

- [ ] **Step 3: Write the component**

Create `components/global/cursor-blob.tsx`:

```tsx
"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

import { prefersReducedMotion } from "@/lib/motion";

import styles from "./cursor-blob.module.css";

export function CursorBlob() {
  const dotRef = useRef<HTMLDivElement>(null);
  const reduced = prefersReducedMotion();

  useEffect(() => {
    if (reduced || !dotRef.current) {
      return;
    }

    const setX = gsap.quickTo(dotRef.current, "x", { duration: 0.4, ease: "power3" });
    const setY = gsap.quickTo(dotRef.current, "y", { duration: 0.4, ease: "power3" });

    const handleMove = (event: PointerEvent) => {
      setX(event.clientX);
      setY(event.clientY);
    };

    window.addEventListener("pointermove", handleMove);
    return () => window.removeEventListener("pointermove", handleMove);
  }, [reduced]);

  if (reduced) {
    return null;
  }

  return <div ref={dotRef} className={styles.dot} data-gsap="global-cursor-blob" aria-hidden="true" />;
}
```

- [ ] **Step 4: Write the CSS**

Create `components/global/cursor-blob.module.css`:

```css
.dot {
  position: fixed;
  top: -6px;
  left: -6px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--signal);
  pointer-events: none;
  z-index: var(--layer-overlay);
  mix-blend-mode: multiply;
}
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run components/global/cursor-blob.test.tsx`
Expected: PASS (2 tests)

- [ ] **Step 6: Mount it in the root layout**

Modify `app/layout.tsx`: add the import and render `<CursorBlob />` as a sibling of `{children}` inside `<body>`.

```ts
import { CursorBlob } from "@/components/global/cursor-blob";
```

```tsx
      <body
        className={`${cabinetGrotesk.variable} ${switzer.variable} ${azeretMono.variable}`}
      >
        {children}
        <CursorBlob />
      </body>
```

- [ ] **Step 7: Run the layout test suite to confirm nothing broke**

Run: `npx vitest run app/layout.test.ts`
Expected: PASS (metadata test is unaffected by this change)

- [ ] **Step 8: Commit**

```bash
git add components/global app/layout.tsx
git commit -m "feat: add a site-wide cursor accent, mounted from the root layout"
```

---

## Task 8: Compose the full homepage

**Files:**
- Modify: `app/page.tsx` (full rewrite)
- Modify: `app/page.test.tsx` (full rewrite)

**Interfaces:**
- Consumes: `SiteNavigation`, `TheBlank` (existing), `HowItMolds` (Task 1), `ThenItsPainted` (Task 2), `NoTwoAlike` (Task 3), `UnboxIt` (Task 5), `SiteFooter` (Task 6).

- [ ] **Step 1: Write the failing test**

Replace `app/page.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Page from "./page";

describe("home page", () => {
  it("presents the full IZA BLANK narrative in order", () => {
    render(<Page />);

    expect(
      screen.getByRole("navigation", { name: "Primary navigation" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);

    const headings = screen.getAllByRole("heading").map((heading) => heading.textContent);
    expect(headings).toEqual([
      "Every figure starts as a blank.",
      "Choose a mold.",
      "Pick up the paint.",
      "No two alike.",
      "Unbox it.",
    ]);

    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run app/page.test.tsx`
Expected: FAIL — only the nav and hero headings exist yet

- [ ] **Step 3: Rewrite the page**

Replace `app/page.tsx`:

```tsx
import { SiteFooter } from "@/components/home/footer/site-footer";
import { SiteNavigation } from "@/components/home/navigation/site-navigation";
import { HowItMolds } from "@/components/home/sections/how-it-molds/how-it-molds";
import { NoTwoAlike } from "@/components/home/sections/no-two-alike/no-two-alike";
import { TheBlank } from "@/components/home/sections/the-blank/the-blank";
import { ThenItsPainted } from "@/components/home/sections/then-its-painted/then-its-painted";
import { UnboxIt } from "@/components/home/sections/unbox-it/unbox-it";

export default function Page() {
  return (
    <main>
      <SiteNavigation />
      <TheBlank />
      <HowItMolds />
      <ThenItsPainted />
      <NoTwoAlike />
      <UnboxIt />
      <SiteFooter />
    </main>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run app/page.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add app/page.tsx app/page.test.tsx
git commit -m "feat: compose the complete IZA BLANK homepage narrative"
```

---

## Task 9: Full verification gate

**Files:** none (verification only).

- [ ] **Step 1: Run the full test suite**

Run: `npx vitest run`
Expected: PASS, zero failures

- [ ] **Step 2: Run the linter**

Run: `npx eslint . --max-warnings=0`
Expected: PASS

- [ ] **Step 3: Run the type checker**

Run: `npx tsc --noEmit`
Expected: PASS

- [ ] **Step 4: Run the production build**

Run: `npm run build`
Expected: build succeeds, `/`, `/studio`, `/create` all present with no route errors

- [ ] **Step 5: Browser QA**

Start the dev server and open `/` at desktop (1280px) and mobile (375px):
- Scroll through all five sections in order; confirm each section's signature animation fires once when scrolled into view (mold cycle, paint drag, scramble stamp, box open).
- Drag the paint swatch onto the blank in Section 3; confirm the fill reveals. Release it off-target; confirm it springs back.
- Confirm "Open your box" navigates to `/studio` and that page reads honestly (not a fake finished product).
- Toggle `prefers-reduced-motion: reduce`; confirm every section shows its resting/final state immediately with no animation, and the cursor accent does not render.
- Confirm no console errors.

- [ ] **Step 6: Commit if any fixes were needed**

```bash
git add -A
git commit -m "fix: address issues found during homepage completion verification"
```

(Skip this step if Steps 1-5 all passed cleanly with no code changes.)

---

## Self-Review Notes

- **Spec coverage:** This plan completes site design spec section 4's full narrative table (Nav done previously, S1 done previously, S2-S5 and Footer here) and the global cursor from section 5. It does not cover the 3D generator itself (section 7's tech stack), which is explicitly out of scope and left for a future plan — `/studio` here is a disclosed placeholder, not the real generator.
- **Placeholder scan:** no TBD/TODO; every step has complete, real code. The `/studio` route's content is itself an honest "not built yet" placeholder by design (per the user's explicit instruction this session), not a spec gap.
- **Type consistency:** every motion hook signature (`useHowItMoldsMotion`, `useThenItsPaintedMotion`, `useNoTwoAlikeMotion`, `useUnboxItMotion`, `useSiteFooterMotion`) takes `RefObject<HTMLElement | null>` matching its component's `useRef<HTMLElement>` call site, consistent with the pattern established in the prior plan's `useTheBlankMotion`/`useSiteNavigationMotion`.
- **Known risk carried forward:** `MorphSVGPlugin` and `Draggable`/`ScrambleTextPlugin` import paths are inferred from GSAP's public free-tier restructuring, not independently re-verified against this repo's installed `node_modules/gsap` version — each task's own RED/GREEN steps will surface any path mismatch immediately during execution.
