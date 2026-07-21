# IZA BLANK Foundation — Rebrand Tokens, Navbar, Hero Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the TYPEFIELD image-to-typography homepage shell with the IZA BLANK foundation — rebranded color tokens, a metaball-indicator navbar, and the "The Blank" hero section — leaving the 3D generator, remaining narrative sections, and asset pipeline for later plans.

**Architecture:** Two-route site (`/` narrative, `/studio` generator — `/studio` not built in this plan). This plan touches only `app/globals.css`, `app/layout.tsx`, `app/page.tsx`, `lib/design-tokens.ts`, a new shared `lib/motion.ts`, and `components/home/**`. It deletes the obsolete `distance-hero` and `photo-rewritten` sections and their supporting `lib/` artwork modules. GSAP motion follows the existing repo convention established in `components/studio/studio-motion.ts`: a `"use client"` hook per component using `gsap.context()` + `ctx.revert()` cleanup, a `HOOK` map of `data-gsap` selectors, and a `prefersReducedMotion()` branch that sets final values with `gsap.set` instead of animating.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, GSAP (core only — no new plugins needed for this plan), CSS Modules, Vitest + Testing Library + jsdom.

## Global Constraints

- GSAP only for motion (no Motion/framer-motion) — per `docs/superpowers/specs/2026-07-19-gsap-motion-mapping-design.md`, retained.
- One non-repeating GSAP signature technique per section/component — per `docs/superpowers/specs/2026-07-21-iza-blank-site-design.md` §4.
- `data-gsap="<page>-<section>-<element>"` naming convention — existing repo convention, e.g. `home-nav-root`, `home-s1-blob`.
- Accessibility: any element wrapping accessible content (headings, alerts, labelled regions) animates with plain `opacity`, never `autoAlpha` — per the established rule (see `components/studio/studio-motion.ts` comments). `autoAlpha` is reserved for purely decorative `aria-hidden` elements.
- Every motion hook must branch on `prefersReducedMotion()` and set final values immediately (no animation) when true.
- Every new color value must keep `lib/design-tokens.test.ts` passing (WCAG AA, contrast ratio >= 4.5) — verified by hand-computation before writing this plan; see Task 2.
- No stock photography, no AI-generated imagery — per site design spec section 8. This plan uses no imagery at all (SVG only), so this constraint is trivially satisfied here but binds later plans.

---

## Task 1: Extract shared `prefersReducedMotion` into `lib/motion.ts`

Both the navbar and hero need the same reduced-motion check already implemented in `components/studio/studio-motion.ts:38-43`. Extract it once instead of copying it a third time.

**Files:**
- Create: `lib/motion.ts`
- Create: `lib/motion.test.ts`
- Modify: `components/studio/studio-motion.ts:1-43`

**Interfaces:**
- Produces: `prefersReducedMotion(): boolean` from `lib/motion.ts` — used by Task 5 (navbar) and Task 6 (hero).

- [ ] **Step 1: Write the failing test**

Create `lib/motion.test.ts`:

```ts
import { describe, expect, it, vi, afterEach } from "vitest";

import { prefersReducedMotion } from "./motion";

describe("prefersReducedMotion", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns false when matchMedia is unavailable", () => {
    vi.stubGlobal("matchMedia", undefined);
    expect(prefersReducedMotion()).toBe(false);
  });

  it("returns true when the media query matches", () => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn().mockReturnValue({ matches: true }),
    );
    expect(prefersReducedMotion()).toBe(true);
  });

  it("returns false when the media query does not match", () => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn().mockReturnValue({ matches: false }),
    );
    expect(prefersReducedMotion()).toBe(false);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run lib/motion.test.ts`
Expected: FAIL with "Cannot find module './motion'"

- [ ] **Step 3: Write minimal implementation**

Create `lib/motion.ts`:

```ts
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run lib/motion.test.ts`
Expected: PASS (3 tests)

- [ ] **Step 5: Re-point `studio-motion.ts` at the shared implementation**

Modify `components/studio/studio-motion.ts`, replacing lines 1-43 (the imports through the local `prefersReducedMotion` definition) with:

```ts
"use client";

import { useEffect, useRef, type RefObject } from "react";
import gsap from "gsap";

import { prefersReducedMotion } from "@/lib/motion";

export type StudioPhase = "empty" | "loading" | "ready";

interface UseStudioMotionOptions {
  readonly rootRef: RefObject<HTMLElement | null>;
  readonly phase: StudioPhase;
  readonly hasError: boolean;
}

const HOOK = {
  stage: '[data-gsap="studio-preview-stage"]',
  empty: '[data-gsap="studio-preview-empty"]',
  canvas: '[data-gsap="studio-preview-canvas"]',
  loading: '[data-gsap="studio-preview-loading"]',
  upload: '[data-gsap="studio-upload-control"]',
  error: '[data-gsap="studio-upload-error"]',
  phrase: '[data-gsap="studio-phrase-control"]',
  density: '[data-gsap="studio-control-density"]',
  contrast: '[data-gsap="studio-control-contrast"]',
  invert: '[data-gsap="studio-control-invert"]',
  privacy: '[data-gsap="studio-privacy-note"]',
} as const;

const ENTRANCE_HOOKS = [
  HOOK.stage,
  HOOK.upload,
  HOOK.phrase,
  HOOK.density,
  HOOK.contrast,
  HOOK.invert,
  HOOK.privacy,
];
```

Leave everything from `export function useStudioMotion` onward (currently starting at line 45) unchanged — it already calls `prefersReducedMotion()` and now resolves it via the import instead of a local definition.

- [ ] **Step 6: Run the full studio motion test suite to confirm nothing broke**

Run: `npx vitest run components/studio/studio-motion.test.tsx components/studio/generator-studio.test.tsx`
Expected: PASS (all existing tests, unchanged behavior)

- [ ] **Step 7: Commit**

```bash
git add lib/motion.ts lib/motion.test.ts components/studio/studio-motion.ts
git commit -m "refactor: extract prefersReducedMotion into a shared lib/motion module"
```

---

## Task 2: Rebrand color tokens (bone/putty/warm-gray palette)

Replace the neutral palette with the "raw material" bone/putty tones from the site design spec section 2, while keeping every value that already passes the WCAG contrast test unchanged. Verified by hand-computation (WCAG relative-luminance formula, matching `lib/design-tokens.ts:37-55`) before writing this task:
- `contrastRatio("#161616", "#ECE6DC")` ~= 14.6 (was ink/paper, ink unchanged, paper changed - still passes >= 4.5)
- `contrastRatio("#5C564D", "#ECE6DC")` ~= 5.84 (new ink-soft against new paper - passes >= 4.5 with real margin)
- `signal`/`paperRaised` pairing is **unchanged** (existing `#c93624` accent already reads as a coral "paint" red and already passes; inventing a brighter replacement was checked by hand and fails at ~2.9 - keeping the existing value avoids that regression entirely)

**Files:**
- Modify: `app/globals.css:3-22`
- Modify: `lib/design-tokens.ts:1-10`

**Interfaces:**
- Consumes: nothing new.
- Produces: same CSS custom property names (`--paper`, `--paper-raised`, `--ink-soft`, `--line`) and the same `COLOR_TOKENS` keys - only values change, so every existing consumer (studio CSS, nav CSS, etc.) keeps working unchanged.

- [ ] **Step 1: Run the existing contrast test to confirm the current baseline passes**

Run: `npx vitest run lib/design-tokens.test.ts`
Expected: PASS (2 tests) - this is the guard this task must not break.

- [ ] **Step 2: Update the CSS tokens**

Modify `app/globals.css`, replacing lines 3-22:

```css
:root {
  --paper: #ece6dc;
  --paper-raised: #f5f1e9;
  --ink: #161616;
  --ink-soft: #5c564d;
  --line: #dcd4c6;
  --signal: #c93624;
  --signal-hover: #ae2e1f;
  --signal-active: #98271b;
  --signal-soft: #f3d5ce;
  --error: #a92d25;
  --success: #23664d;
  --focus: #81463b;
  --overlay: rgb(22 22 22 / 54%);
  --radius-surface: 16px;
  --radius-control: 999px;
  --layer-base: 0;
  --layer-nav: 20;
  --layer-overlay: 40;
}
```

- [ ] **Step 3: Update the JS token mirror**

Modify `lib/design-tokens.ts`, replacing lines 1-10:

```ts
export const COLOR_TOKENS = {
  paper: "#ece6dc",
  paperRaised: "#f5f1e9",
  ink: "#161616",
  inkSoft: "#5c564d",
  line: "#dcd4c6",
  signal: "#c93624",
  error: "#a92d25",
  success: "#23664d",
} as const;
```

- [ ] **Step 4: Run the contrast test to confirm it still passes with the new values**

Run: `npx vitest run lib/design-tokens.test.ts`
Expected: PASS (2 tests)

- [ ] **Step 5: Commit**

```bash
git add app/globals.css lib/design-tokens.ts
git commit -m "feat: rebrand color tokens to the IZA BLANK bone/putty palette"
```

---

## Task 3: Update site metadata

**Files:**
- Modify: `app/layout.tsx:67-71`
- Create: `app/layout.test.ts`

**Interfaces:**
- Consumes: nothing new.
- Produces: nothing new consumed elsewhere - metadata is read by Next.js directly.

- [ ] **Step 1: Write the failing test**

Create `app/layout.test.ts`:

```ts
import { describe, expect, it } from "vitest";

import { metadata } from "./layout";

describe("root layout metadata", () => {
  it("introduces IZA BLANK, not the retired typography generator", () => {
    expect(metadata.title).toBe(
      "IZA BLANK — Mold, paint, and export your own 3D figure",
    );
    expect(metadata.description).toBe(
      "An online generator for one-of-one 3D designer-toy figures. Mold a shape, paint it, and export it — right in your browser.",
    );
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run app/layout.test.ts`
Expected: FAIL - title/description still reference TYPEFIELD

- [ ] **Step 3: Update the metadata**

Modify `app/layout.tsx`, replacing lines 67-71:

```ts
export const metadata: Metadata = {
  title: "IZA BLANK — Mold, paint, and export your own 3D figure",
  description:
    "An online generator for one-of-one 3D designer-toy figures. Mold a shape, paint it, and export it — right in your browser.",
};
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run app/layout.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add app/layout.tsx app/layout.test.ts
git commit -m "feat: update site metadata for the IZA BLANK pivot"
```

---

## Task 4: Delete the obsolete TYPEFIELD sections

`distance-hero` and `photo-rewritten` belong to the retired image-to-typography concept (see `docs/superpowers/specs/2026-07-21-iza-blank-site-design.md` section 0 supersession note). Nothing outside their own directories imports their internals except the two files this task also updates. `components/home/static-motion-boundary.test.ts` asserted a "no GSAP in components/home yet" boundary that existed specifically to gate premature motion work before it was authorized - Tasks 5-6 intentionally cross that boundary now, so the test's premise is retired along with it, not preserved.

**Files:**
- Delete: `components/home/sections/distance-hero/` (all 7 files: `distance-hero.tsx`, `distance-hero.module.css`, `distance-hero.test.tsx`, `hero-artwork.tsx`, `hero-artwork.test.tsx`, `hero-copy.tsx`, `hero-motion-root.tsx`)
- Delete: `components/home/sections/photo-rewritten/` (all 5 files: `photo-rewritten.tsx`, `photo-rewritten.module.css`, `photo-rewritten.test.tsx`, `comparison-frame.tsx`, `comparison-frame.test.tsx`)
- Delete: `lib/hero-artwork.ts`, `lib/hero-artwork.test.ts`
- Delete: `lib/section-two-artwork.ts`, `lib/section-two-artwork.test.ts`
- Delete: `components/home/static-motion-boundary.test.ts`

**Interfaces:** none - pure deletion. Confirmed via `Grep` that no file outside these two directories and their own tests imports `hero-artwork` or `section-two-artwork`.

- [ ] **Step 1: Delete the files**

```bash
rm -rf "components/home/sections/distance-hero" "components/home/sections/photo-rewritten"
rm -f lib/hero-artwork.ts lib/hero-artwork.test.ts lib/section-two-artwork.ts lib/section-two-artwork.test.ts
rm -f components/home/static-motion-boundary.test.ts
```

- [ ] **Step 2: Confirm nothing else still references the deleted paths**

Run: `grep -rE "distance-hero|photo-rewritten|hero-artwork|section-two-artwork" --include="*.ts" --include="*.tsx" app components lib`
Expected: no matches (Task 8 will update `app/typography-boundary.test.ts`'s reference in the same pass as Task 6, so if it still shows up here, that's expected until Task 8 runs - note it and continue).

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "chore: remove the retired distance-hero and photo-rewritten sections"
```

---

## Task 5: Rebuild the navbar with the metaball indicator

Implements the nav row from `docs/superpowers/specs/2026-07-21-iza-blank-site-design.md` section 4: an SVG goo-filter pill that travels between links with an elastic ease (the "metaball" quality comes from the organic blur/contrast edge plus the elastic overshoot, not from merging multiple circles - this plan does not implement true multi-shape metaball blending, which belongs to the 3D engine, not 2D UI chrome), plus a once-only clip-path "peel" reveal on mount.

**Files:**
- Modify: `components/home/navigation/site-navigation.tsx` (full rewrite)
- Modify: `components/home/navigation/site-navigation.module.css` (full rewrite)
- Modify: `components/home/navigation/site-navigation.test.tsx` (full rewrite)
- Create: `components/home/navigation/site-navigation-motion.ts`
- Create: `components/home/navigation/site-navigation-motion.test.tsx`

**Interfaces:**
- Consumes: `prefersReducedMotion` from `@/lib/motion` (Task 1).
- Produces: `useSiteNavigationMotion(rootRef: RefObject<HTMLElement | null>): void` and `moveIndicatorTo(indicator: HTMLElement, root: HTMLElement, link: HTMLElement, reduced: boolean): void`, both from `site-navigation-motion.ts` - no other task consumes these, but `moveIndicatorTo` is exported specifically so Step 1 below can test it directly.

- [ ] **Step 1: Write the failing motion tests**

Create `components/home/navigation/site-navigation-motion.test.tsx`:

```tsx
import { act, render } from "@testing-library/react";
import { useRef } from "react";
import gsap from "gsap";
import { afterEach, describe, expect, it, vi } from "vitest";

import { moveIndicatorTo, useSiteNavigationMotion } from "./site-navigation-motion";

function stubRect(element: HTMLElement, rect: Partial<DOMRect>) {
  element.getBoundingClientRect = vi.fn(
    () => ({ top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0, x: 0, y: 0, toJSON() {}, ...rect }),
  );
}

describe("moveIndicatorTo", () => {
  it("sets the indicator position directly when reduced motion is preferred", () => {
    const root = document.createElement("div");
    const link = document.createElement("a");
    const indicator = document.createElement("span");
    stubRect(root, { left: 10 });
    stubRect(link, { left: 50, width: 80 });

    const setSpy = vi.spyOn(gsap, "set");
    moveIndicatorTo(indicator, root, link, true);

    expect(setSpy).toHaveBeenCalledWith(indicator, { x: 40, width: 80, opacity: 1 });
    setSpy.mockRestore();
  });

  it("tweens the indicator position when motion is allowed", () => {
    const root = document.createElement("div");
    const link = document.createElement("a");
    const indicator = document.createElement("span");
    stubRect(root, { left: 0 });
    stubRect(link, { left: 120, width: 64 });

    const toSpy = vi.spyOn(gsap, "to");
    moveIndicatorTo(indicator, root, link, false);

    expect(toSpy).toHaveBeenCalledWith(
      indicator,
      expect.objectContaining({ x: 120, width: 64, opacity: 1 }),
    );
    toSpy.mockRestore();
  });
});

function NavFixture() {
  const rootRef = useRef<HTMLElement>(null);
  useSiteNavigationMotion(rootRef);

  return (
    <nav ref={rootRef} data-gsap="home-nav-root">
      <a href="/" data-gsap="home-nav-mark">IZA BLANK</a>
      <span data-gsap="home-nav-indicator" />
      <a href="#mold" data-gsap="home-nav-link-mold">How It Molds</a>
    </nav>
  );
}

describe("useSiteNavigationMotion", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("reveals the mark and links immediately under reduced motion", () => {
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true }));

    const { getByText } = render(<NavFixture />);

    expect(getByText("IZA BLANK")).toHaveStyle({ clipPath: "inset(0px 0% 0px 0px)" });
  });

  it("calls ctx.revert exactly once per unmount", () => {
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true }));
    const revertSpy = vi.fn();
    const contextSpy = vi
      .spyOn(gsap, "context")
      .mockImplementation((func) => {
        func?.();
        return { revert: revertSpy } as unknown as ReturnType<typeof gsap.context>;
      });

    const { unmount } = render(<NavFixture />);
    unmount();

    expect(revertSpy).toHaveBeenCalledTimes(1);
    contextSpy.mockRestore();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run components/home/navigation/site-navigation-motion.test.tsx`
Expected: FAIL with "Cannot find module './site-navigation-motion'"

- [ ] **Step 3: Write the motion hook**

Create `components/home/navigation/site-navigation-motion.ts`:

```ts
"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";

import { prefersReducedMotion } from "@/lib/motion";

const INDICATOR_SELECTOR = '[data-gsap="home-nav-indicator"]';
const MARK_SELECTOR = '[data-gsap="home-nav-mark"]';
const LINK_SELECTOR = '[data-gsap^="home-nav-link-"]';

export function moveIndicatorTo(
  indicator: HTMLElement,
  root: HTMLElement,
  link: HTMLElement,
  reduced: boolean,
): void {
  const rootBox = root.getBoundingClientRect();
  const linkBox = link.getBoundingClientRect();
  const x = linkBox.left - rootBox.left;

  if (reduced) {
    gsap.set(indicator, { x, width: linkBox.width, opacity: 1 });
    return;
  }

  gsap.to(indicator, {
    x,
    width: linkBox.width,
    opacity: 1,
    duration: 0.35,
    ease: "elastic.out(1, 0.6)",
  });
}

export function useSiteNavigationMotion(rootRef: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return;
    }

    const reduced = prefersReducedMotion();
    const links = Array.from(root.querySelectorAll<HTMLElement>(LINK_SELECTOR));
    const indicator = root.querySelector<HTMLElement>(INDICATOR_SELECTOR);
    const mark = root.querySelector<HTMLElement>(MARK_SELECTOR);

    const listeners = links.map((link) => {
      const handler = () => {
        if (indicator) {
          moveIndicatorTo(indicator, root, link, reduced);
        }
      };
      link.addEventListener("pointerenter", handler);
      link.addEventListener("focus", handler);
      return { link, handler };
    });

    const ctx = gsap.context(() => {
      const revealTargets = [mark, ...links].filter(
        (node): node is HTMLElement => node !== null,
      );

      if (reduced) {
        gsap.set(revealTargets, { clipPath: "inset(0 0% 0 0)", opacity: 1 });
        return;
      }

      gsap.fromTo(
        revealTargets,
        { clipPath: "inset(0 100% 0 0)", opacity: 0 },
        {
          clipPath: "inset(0 0% 0 0)",
          opacity: 1,
          duration: 0.5,
          stagger: 0.08,
          ease: "power2.out",
        },
      );
    }, root);

    return () => {
      ctx.revert();
      listeners.forEach(({ link, handler }) => {
        link.removeEventListener("pointerenter", handler);
        link.removeEventListener("focus", handler);
      });
    };
  }, [rootRef]);
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run components/home/navigation/site-navigation-motion.test.tsx`
Expected: PASS (4 tests)

- [ ] **Step 5: Write the failing component test**

Replace `components/home/navigation/site-navigation.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SiteNavigation } from "./site-navigation";

describe("SiteNavigation", () => {
  it("renders one named navigation with the IZA BLANK destinations", () => {
    const { container } = render(<SiteNavigation />);

    expect(
      screen.getByRole("navigation", { name: "Primary navigation" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "IZA BLANK" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(screen.getByRole("link", { name: "How It Molds" })).toHaveAttribute(
      "href",
      "#mold",
    );
    expect(
      screen.getByRole("link", { name: "Then It's Painted" }),
    ).toHaveAttribute("href", "#paint");
    expect(screen.getByRole("link", { name: "One of One" })).toHaveAttribute(
      "href",
      "#rarity",
    );
    expect(screen.getByRole("link", { name: "Unbox It" })).toHaveAttribute(
      "href",
      "#unbox",
    );

    expect(
      Array.from(container.querySelectorAll("[data-gsap]")).map((node) =>
        node.getAttribute("data-gsap"),
      ),
    ).toEqual([
      "home-nav-root",
      "home-nav-mark",
      "home-nav-indicator",
      "home-nav-link-mold",
      "home-nav-link-paint",
      "home-nav-link-rarity",
      "home-nav-link-unbox",
    ]);
  });
});
```

- [ ] **Step 6: Run test to verify it fails**

Run: `npx vitest run components/home/navigation/site-navigation.test.tsx`
Expected: FAIL - old copy ("TYPEFIELD", "Work", "Process", "Create") no longer matches

- [ ] **Step 7: Rewrite the component**

Replace `components/home/navigation/site-navigation.tsx`:

```tsx
"use client";

import Link from "next/link";
import { useRef } from "react";

import { useSiteNavigationMotion } from "./site-navigation-motion";
import styles from "./site-navigation.module.css";

const LINKS = [
  { href: "#mold", label: "How It Molds", hook: "home-nav-link-mold" },
  { href: "#paint", label: "Then It's Painted", hook: "home-nav-link-paint" },
  { href: "#rarity", label: "One of One", hook: "home-nav-link-rarity" },
  { href: "#unbox", label: "Unbox It", hook: "home-nav-link-unbox" },
] as const;

export function SiteNavigation() {
  const rootRef = useRef<HTMLElement>(null);
  useSiteNavigationMotion(rootRef);

  return (
    <nav
      ref={rootRef}
      className={styles.root}
      aria-label="Primary navigation"
      data-gsap="home-nav-root"
    >
      <svg aria-hidden="true" focusable="false" className={styles.gooDefs}>
        <filter id="nav-goo">
          <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10"
          />
        </filter>
      </svg>
      <Link className={styles.mark} href="/" data-gsap="home-nav-mark">
        IZA BLANK
      </Link>
      <div className={styles.links}>
        <span className={styles.indicator} data-gsap="home-nav-indicator" />
        {LINKS.map((link) => (
          <Link key={link.hook} href={link.href} data-gsap={link.hook}>
            {link.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
```

- [ ] **Step 8: Write the CSS**

Replace `components/home/navigation/site-navigation.module.css`:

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

.gooDefs {
  position: absolute;
  width: 0;
  height: 0;
}

.mark {
  font-family: var(--font-azeret-mono), monospace;
  font-size: 0.875rem;
  font-weight: 500;
  letter-spacing: 0.08em;
}

.links {
  position: relative;
  display: flex;
  align-items: center;
  gap: clamp(16px, 2.5vw, 32px);
  color: var(--ink-soft);
  font-size: 0.875rem;
  filter: url(#nav-goo);
}

.links a {
  position: relative;
  z-index: 1;
  transition: color 160ms ease;
}

.links a:hover,
.links a:focus-visible {
  color: var(--paper-raised);
}

.indicator {
  position: absolute;
  top: 50%;
  left: 0;
  height: 32px;
  transform: translateY(-50%);
  border-radius: var(--radius-control);
  background: var(--signal);
  opacity: 0;
  pointer-events: none;
}

@media (max-width: 767px) {
  .root {
    width: calc(100% - 32px);
    height: 64px;
  }

  .links {
    filter: none;
  }

  .links > a {
    display: none;
  }
}
```

- [ ] **Step 9: Run test to verify it passes**

Run: `npx vitest run components/home/navigation/site-navigation.test.tsx`
Expected: PASS

- [ ] **Step 10: Commit**

```bash
git add components/home/navigation
git commit -m "feat: rebuild the navbar with a goo-filter metaball indicator"
```

---

## Task 6: Build "The Blank" hero section

Implements S1 from the site design spec: an idle-breathing SVG blob (the "Blob Amorphous" silhouette from the brainstorm's visual companion) with a headline entrance, no WebGL - per spec section 4, S1 is deliberately SVG-only.

**Files:**
- Create: `components/home/sections/the-blank/the-blank.tsx`
- Create: `components/home/sections/the-blank/the-blank.module.css`
- Create: `components/home/sections/the-blank/the-blank-motion.ts`
- Create: `components/home/sections/the-blank/the-blank-motion.test.tsx`
- Create: `components/home/sections/the-blank/the-blank.test.tsx`

**Interfaces:**
- Consumes: `prefersReducedMotion` from `@/lib/motion` (Task 1).
- Produces: `TheBlank` component from `the-blank.tsx` - consumed by Task 7 (`app/page.tsx`).

- [ ] **Step 1: Write the failing motion test**

Create `components/home/sections/the-blank/the-blank-motion.test.tsx`:

```tsx
import { render } from "@testing-library/react";
import { useRef } from "react";
import gsap from "gsap";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useTheBlankMotion } from "./the-blank-motion";

function Fixture() {
  const rootRef = useRef<HTMLElement>(null);
  useTheBlankMotion(rootRef);

  return (
    <section ref={rootRef} data-gsap="home-s1-root">
      <h1 data-gsap="home-s1-heading">Every figure starts as a blank.</h1>
      <p data-gsap="home-s1-subhead">Mold it. Paint it.</p>
      <svg data-gsap="home-s1-blob" role="img" aria-label="An unshaped blank figure">
        <path d="M0 0" />
      </svg>
    </section>
  );
}

describe("useTheBlankMotion", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sets the heading, subhead, and blob to their resting state under reduced motion", () => {
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true }));

    const { getByText } = render(<Fixture />);

    expect(getByText("Every figure starts as a blank.")).toHaveStyle({ opacity: "1" });
    expect(getByText("Mold it. Paint it.")).toHaveStyle({ opacity: "1" });
  });

  it("calls ctx.revert exactly once per unmount", () => {
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true }));
    const revertSpy = vi.fn();
    const contextSpy = vi
      .spyOn(gsap, "context")
      .mockImplementation((func) => {
        func?.();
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

Run: `npx vitest run components/home/sections/the-blank/the-blank-motion.test.tsx`
Expected: FAIL with "Cannot find module './the-blank-motion'"

- [ ] **Step 3: Write the motion hook**

Create `components/home/sections/the-blank/the-blank-motion.ts`:

```ts
"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";

import { prefersReducedMotion } from "@/lib/motion";

const HOOK = {
  heading: '[data-gsap="home-s1-heading"]',
  subhead: '[data-gsap="home-s1-subhead"]',
  blob: '[data-gsap="home-s1-blob"]',
} as const;

export function useTheBlankMotion(rootRef: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    if (!rootRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) {
        gsap.set([HOOK.heading, HOOK.subhead], { opacity: 1, y: 0 });
        gsap.set(HOOK.blob, { scaleX: 1, scaleY: 1, rotate: 0 });
        return;
      }

      gsap
        .timeline()
        .from(HOOK.heading, { opacity: 0, y: 16, duration: 0.5 })
        .from(HOOK.subhead, { opacity: 0, y: 12, duration: 0.4 }, "-=0.25");

      gsap.to(HOOK.blob, {
        scaleX: 1.04,
        scaleY: 0.96,
        rotate: 2,
        duration: 3.2,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        transformOrigin: "50% 50%",
      });
    }, rootRef);

    return () => ctx.revert();
  }, [rootRef]);
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run components/home/sections/the-blank/the-blank-motion.test.tsx`
Expected: PASS (2 tests)

- [ ] **Step 5: Write the failing component test**

Create `components/home/sections/the-blank/the-blank.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { TheBlank } from "./the-blank";

describe("TheBlank", () => {
  it("renders the hero heading, subhead, and labelled blob", () => {
    const { container } = render(<TheBlank />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Every figure starts as a blank.",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Mold it. Paint it. Make the one nobody else has."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "An unshaped blank figure" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: "The Blank" }),
    ).toHaveAttribute("id", "hero");

    expect(
      Array.from(container.querySelectorAll("[data-gsap]")).map((node) =>
        node.getAttribute("data-gsap"),
      ),
    ).toEqual(["home-s1-root", "home-s1-heading", "home-s1-subhead", "home-s1-blob"]);
  });
});
```

- [ ] **Step 6: Run test to verify it fails**

Run: `npx vitest run components/home/sections/the-blank/the-blank.test.tsx`
Expected: FAIL with "Cannot find module './the-blank'"

- [ ] **Step 7: Write the component**

Create `components/home/sections/the-blank/the-blank.tsx`:

```tsx
"use client";

import { useRef } from "react";

import { useTheBlankMotion } from "./the-blank-motion";
import styles from "./the-blank.module.css";

export function TheBlank() {
  const rootRef = useRef<HTMLElement>(null);
  useTheBlankMotion(rootRef);

  return (
    <section
      ref={rootRef}
      id="hero"
      className={styles.stage}
      aria-label="The Blank"
      data-gsap="home-s1-root"
    >
      <div className={styles.copy}>
        <h1 className={styles.heading} data-gsap="home-s1-heading">
          Every figure starts as a blank.
        </h1>
        <p className={styles.subhead} data-gsap="home-s1-subhead">
          Mold it. Paint it. Make the one nobody else has.
        </p>
      </div>
      <svg
        className={styles.blob}
        data-gsap="home-s1-blob"
        viewBox="0 0 200 260"
        role="img"
        aria-label="An unshaped blank figure"
      >
        <path d="M100 15 C 150 15 170 55 168 100 C 166 140 180 160 165 195 C 150 235 130 245 100 245 C 70 245 50 235 35 195 C 20 160 34 140 32 100 C 30 55 50 15 100 15 Z" />
      </svg>
    </section>
  );
}
```

- [ ] **Step 8: Write the CSS**

Create `components/home/sections/the-blank/the-blank.module.css`:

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
  padding-top: 96px;
}

.copy {
  display: grid;
  gap: 20px;
  max-width: 40ch;
}

.heading {
  margin: 0;
  font-family: var(--font-cabinet-grotesk), var(--font-switzer), Arial, sans-serif;
  font-size: clamp(2.75rem, 6vw, 5rem);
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

.blob {
  justify-self: center;
  width: min(100%, 420px);
  height: auto;
  fill: var(--line);
}

@media (max-width: 767px) {
  .stage {
    grid-template-columns: minmax(0, 1fr);
    padding-top: 88px;
  }

  .blob {
    order: -1;
    width: min(60%, 260px);
  }
}
```

- [ ] **Step 9: Run test to verify it passes**

Run: `npx vitest run components/home/sections/the-blank/the-blank.test.tsx`
Expected: PASS

- [ ] **Step 10: Commit**

```bash
git add components/home/sections/the-blank
git commit -m "feat: build The Blank hero section with an idle-breathing blob"
```

---

## Task 7: Compose the new homepage and update its test

**Files:**
- Modify: `app/page.tsx` (full rewrite)
- Modify: `app/page.test.tsx` (full rewrite)

**Interfaces:**
- Consumes: `SiteNavigation` (Task 5), `TheBlank` (Task 6).

- [ ] **Step 1: Write the failing test**

Replace `app/page.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Page from "./page";

describe("home page", () => {
  it("presents the IZA BLANK nav and hero", () => {
    render(<Page />);

    expect(
      screen.getByRole("navigation", { name: "Primary navigation" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(
      screen.getByRole("heading", { name: "Every figure starts as a blank." }),
    ).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "The Blank" })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run app/page.test.tsx`
Expected: FAIL - `Page` still renders the deleted `DistanceHero`/`PhotoRewritten` imports (this will actually be a build/import error until Step 3, since Task 4 already deleted those files)

- [ ] **Step 3: Rewrite the page**

Replace `app/page.tsx`:

```tsx
import { SiteNavigation } from "@/components/home/navigation/site-navigation";
import { TheBlank } from "@/components/home/sections/the-blank/the-blank";

export default function Page() {
  return (
    <main>
      <SiteNavigation />
      <TheBlank />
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
git commit -m "feat: compose the IZA BLANK homepage from the new nav and hero"
```

---

## Task 8: Repoint the typography boundary test

`app/typography-boundary.test.ts:33-43` reads `components/home/sections/distance-hero/distance-hero.module.css`, which Task 4 deleted. Repoint it at the new hero's stylesheet.

**Files:**
- Modify: `app/typography-boundary.test.ts:33-43`

**Interfaces:** none.

- [ ] **Step 1: Confirm the test currently fails after Task 4's deletion**

Run: `npx vitest run app/typography-boundary.test.ts`
Expected: FAIL - `ENOENT` reading the deleted `distance-hero.module.css` path

- [ ] **Step 2: Repoint the path**

Modify `app/typography-boundary.test.ts`, replacing lines 33-43:

```ts
    const heroStyles = readFileSync(
      join(
        process.cwd(),
        "components",
        "home",
        "sections",
        "the-blank",
        "the-blank.module.css",
      ),
      "utf8",
    );
```

- [ ] **Step 3: Run test to verify it passes**

Run: `npx vitest run app/typography-boundary.test.ts`
Expected: PASS - `the-blank.module.css` already contains `var(--font-cabinet-grotesk)` (Task 6, Step 8) and `site-navigation.module.css` already contains `var(--font-azeret-mono)` (Task 5, Step 8), so both assertions hold without further changes.

- [ ] **Step 4: Commit**

```bash
git add app/typography-boundary.test.ts
git commit -m "test: repoint the typography boundary at the new hero stylesheet"
```

---

## Task 9: Full verification gate

**Files:** none (verification only).

- [ ] **Step 1: Run the full test suite**

Run: `npx vitest run`
Expected: PASS, zero failures, zero unexpectedly-skipped files

- [ ] **Step 2: Run the linter**

Run: `npx eslint . --max-warnings=0`
Expected: PASS

- [ ] **Step 3: Run the type checker**

Run: `npx tsc --noEmit`
Expected: PASS

- [ ] **Step 4: Run the production build**

Run: `npm run build`
Expected: build succeeds, no route errors for `/` (note: `/create` still exists and still builds - it is untouched by this plan and remains the old 2D generator route until a later plan replaces it with `/studio`)

- [ ] **Step 5: Browser QA**

Start the dev server and open `/` at desktop (1280px) and mobile (375px) widths:
- Confirm the nav wordmark reads "IZA BLANK" and the four links read "How It Molds", "Then It's Painted", "One of One", "Unbox It".
- Hover/focus each nav link and confirm the pill indicator travels to it with a soft elastic settle (real browser only - jsdom cannot verify pixel movement, per Task 5's test design).
- Confirm the hero headline "Every figure starts as a blank." renders with the Cabinet Grotesk display face, and the blob shape gently breathes (scale/rotate) without ever fully stopping.
- Toggle `prefers-reduced-motion: reduce` (via browser devtools or OS setting) and confirm the nav reveals instantly (no stagger), the indicator jumps instead of tweening, and the blob holds still at rest.
- Confirm no console errors.

- [ ] **Step 6: Commit if any fixes were needed**

```bash
git add -A
git commit -m "fix: address issues found during IZA BLANK foundation verification"
```

(Skip this step if Steps 1-5 all passed cleanly with no code changes.)

---

## Self-Review Notes

- **Spec coverage:** This plan covers site design spec section 2 (color tokens, typography reuse), section 4 Nav row and S1 row only. Section 4 S2-S5, section 5 (buttons/cursor/loader/studio controls), section 6 (remaining copy), section 7 (3D tech stack), and section 8 (asset production) are explicitly deferred to later plans - this plan does not claim to cover them.
- **Placeholder scan:** no TBD/TODO; every step has complete, real code.
- **Type consistency:** `useSiteNavigationMotion(rootRef: RefObject<HTMLElement | null>)` and `useTheBlankMotion(rootRef: RefObject<HTMLElement | null>)` match their usage in Task 5 Step 7 and Task 6 Step 7 respectively. `moveIndicatorTo`'s signature matches between its definition (Task 5 Step 3) and its test (Task 5 Step 1).
- **Known gap carried forward:** true multi-shape metaball merging (as opposed to a single goo-filtered elastic pill) is explicitly out of scope for this plan's nav indicator - flagged in Task 5's intro so it isn't mistaken for an oversight.
