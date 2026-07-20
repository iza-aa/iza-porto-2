# Section 2 Editorial Proof Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an accessible, responsive editorial comparison section that reveals the approved source photograph beneath its typographic field and follows the homepage hero.

**Architecture:** A server component owns Section 2 semantics and copy. One small client leaf owns an uncontrolled native range input and synchronizes a CSS custom property directly, avoiding React renders during continuous pointer movement. The section reuses immutable hero assets, adds no GSAP in this round, and exposes stable hooks for the later Draggable enhancement.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript 6, CSS Modules, Next Image, Vitest, Testing Library.

## Global Constraints

- Follow `docs/superpowers/specs/2026-07-20-section-2-editorial-proof-design.md` exactly.
- Modify only the files named in that spec's allowed-files section.
- Reuse the immutable 2400x1600 hero source and composite assets; add no image files.
- Add no GSAP, Motion, canvas, engine, dependency, or global CSS change.
- Keep Section 1 visually and functionally unchanged.
- Use no React state for continuous comparison values.
- Preserve `id="process"` as the Section 1 secondary CTA target.
- Keep the four required hooks unique: `home-s2-headline`, `home-s2-body`, `home-s2-frame`, `home-s2-wipe-handle`.
- Render a coherent 50/50 comparison before hydration.
- Keep both captions outside the image.
- Use the existing paper, ink, signal-red, font, and control-radius tokens.
- Do not touch `.claude/**` or Claude-owned worktree files.

---

### Task 1: Register the Section 2 Artwork Contract

**Files:**
- Create: `lib/section-two-artwork.test.ts`
- Create: `lib/section-two-artwork.ts`

**Interfaces:**
- Consumes: immutable public paths created for Section 1.
- Produces: `SECTION_TWO_ARTWORK` with `source`, `output`, `sourceSize`, `initialPosition`, and `description` literal properties.

- [ ] **Step 1: Write the failing manifest test**

Create `lib/section-two-artwork.test.ts`:

```ts
import { describe, expect, it } from "vitest";

import { SECTION_TWO_ARTWORK } from "./section-two-artwork";

describe("SECTION_TWO_ARTWORK", () => {
  it("registers the aligned source and typographic field", () => {
    expect(SECTION_TWO_ARTWORK).toEqual({
      source: "/artworks/hero/typefield-architecture-source.webp",
      output: "/artworks/hero/typefield-architecture-composite.webp",
      sourceSize: { width: 2400, height: 1600 },
      initialPosition: 50,
      description:
        "The comparison shows a solitary figure beside civic architecture. The left side is the source photograph and the right side is reconstructed from words.",
    });
  });
});
```

- [ ] **Step 2: Run the test and verify RED**

Run:

```text
npm test -- lib/section-two-artwork.test.ts --run
```

Expected: FAIL because `lib/section-two-artwork.ts` does not exist.

- [ ] **Step 3: Implement the immutable manifest**

Create `lib/section-two-artwork.ts`:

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

- [ ] **Step 4: Run the test and verify GREEN**

Run:

```text
npm test -- lib/section-two-artwork.test.ts --run
```

Expected: 1 file and 1 test pass.

- [ ] **Step 5: Commit the manifest**

```text
git add -- lib/section-two-artwork.ts lib/section-two-artwork.test.ts
git commit -m "feat: register section two comparison artwork"
```

---

### Task 2: Build the Native Comparison Client Leaf

**Files:**
- Create: `components/home/sections/photo-rewritten/comparison-frame.test.tsx`
- Create: `components/home/sections/photo-rewritten/comparison-frame.tsx`
- Create: `components/home/sections/photo-rewritten/photo-rewritten.module.css`

**Interfaces:**
- Consumes: `SECTION_TWO_ARTWORK` from Task 1.
- Produces: `ComparisonFrame`, `formatComparisonValue(sourcePercent: number): string`, and the `data-comparison-frame` test surface.
- The frame owns `data-gsap="home-s2-frame"`; the visible semantic handle owns `data-gsap="home-s2-wipe-handle"`.

- [ ] **Step 1: Write failing comparison tests**

Create `components/home/sections/photo-rewritten/comparison-frame.test.tsx`:

```tsx
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ComparisonFrame, formatComparisonValue } from "./comparison-frame";

afterEach(cleanup);

describe("ComparisonFrame", () => {
  it("renders an aligned 50/50 comparison with native range semantics", () => {
    const { container } = render(<ComparisonFrame />);
    const frame = container.querySelector<HTMLElement>("[data-comparison-frame]");
    const input = screen.getByRole("slider", {
      name: "Reveal the source photograph",
    });

    expect(frame).toHaveStyle({ "--comparison-position": "50%" });
    expect(input).toHaveValue("50");
    expect(input).toHaveAttribute(
      "aria-valuetext",
      "50% source photograph, 50% typographic field",
    );
    expect(container.querySelectorAll('[data-gsap="home-s2-frame"]')).toHaveLength(1);
    expect(
      container.querySelectorAll('[data-gsap="home-s2-wipe-handle"]'),
    ).toHaveLength(1);
  });

  it("updates CSS and accessible value text without a React state contract", () => {
    const { container } = render(<ComparisonFrame />);
    const frame = container.querySelector<HTMLElement>("[data-comparison-frame]");
    const input = screen.getByRole("slider", {
      name: "Reveal the source photograph",
    });

    fireEvent.input(input, { target: { value: "72" } });

    expect(frame).toHaveStyle({ "--comparison-position": "72%" });
    expect(input).toHaveAttribute(
      "aria-valuetext",
      "72% source photograph, 28% typographic field",
    );
  });

  it("formats clamped source and field percentages", () => {
    expect(formatComparisonValue(-4)).toBe(
      "0% source photograph, 100% typographic field",
    );
    expect(formatComparisonValue(38)).toBe(
      "38% source photograph, 62% typographic field",
    );
    expect(formatComparisonValue(112)).toBe(
      "100% source photograph, 0% typographic field",
    );
  });
});
```

- [ ] **Step 2: Run the tests and verify RED**

Run:

```text
npm test -- components/home/sections/photo-rewritten/comparison-frame.test.tsx --run
```

Expected: FAIL because `comparison-frame.tsx` does not exist.

- [ ] **Step 3: Create the initial CSS Module contract**

Create `components/home/sections/photo-rewritten/photo-rewritten.module.css`:

```css
.frame {
  --comparison-position: 50%;
  position: relative;
  aspect-ratio: 3 / 2;
  overflow: hidden;
  background: var(--paper);
}

.image,
.sourceClip,
.range,
.divider,
.dividerLine {
  position: absolute;
  inset: 0;
}

.image {
  object-fit: cover;
}

.sourceClip {
  clip-path: inset(0 calc(100% - var(--comparison-position)) 0 0);
}

.range {
  z-index: 3;
  width: 100%;
  height: 100%;
  margin: 0;
  cursor: ew-resize;
  opacity: 0;
}

.divider {
  z-index: 2;
  pointer-events: none;
}

.dividerLine {
  right: auto;
  left: var(--comparison-position);
  width: 1px;
  background: var(--signal);
}

.handle {
  position: absolute;
  top: 50%;
  left: clamp(24px, var(--comparison-position), calc(100% - 24px));
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: var(--radius-control);
  background: var(--signal);
  transform: translate(-50%, -50%);
}

.handle::before,
.handle::after {
  width: 1px;
  height: 12px;
  background: var(--paper-raised);
  content: "";
}

.handle::before {
  transform: translateX(-3px);
}

.handle::after {
  position: absolute;
  transform: translateX(3px);
}

.range:focus-visible ~ .divider .handle {
  outline: 2px solid var(--ink);
  outline-offset: 4px;
}
```

- [ ] **Step 4: Implement the client leaf**

Create `components/home/sections/photo-rewritten/comparison-frame.tsx`:

```tsx
"use client";

import Image from "next/image";
import { type CSSProperties, type FormEvent, useRef } from "react";

import { SECTION_TWO_ARTWORK } from "@/lib/section-two-artwork";

import styles from "./photo-rewritten.module.css";

type ComparisonStyle = CSSProperties & {
  "--comparison-position": string;
};

function clampComparisonValue(value: number) {
  return Math.min(100, Math.max(0, Math.round(value)));
}

export function formatComparisonValue(sourcePercent: number) {
  const source = clampComparisonValue(sourcePercent);
  return `${source}% source photograph, ${100 - source}% typographic field`;
}

export function ComparisonFrame() {
  const frameRef = useRef<HTMLDivElement>(null);
  const initial = SECTION_TWO_ARTWORK.initialPosition;

  function handleInput(event: FormEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const source = clampComparisonValue(Number(input.value));

    frameRef.current?.style.setProperty("--comparison-position", `${source}%`);
    input.setAttribute("aria-valuetext", formatComparisonValue(source));
  }

  return (
    <div
      className={styles.frame}
      data-comparison-frame
      data-gsap="home-s2-frame"
      ref={frameRef}
      style={{ "--comparison-position": `${initial}%` } as ComparisonStyle}
    >
      <Image
        className={styles.image}
        src={SECTION_TWO_ARTWORK.output}
        alt=""
        fill
        sizes="(max-width: 767px) calc(100vw - 32px), min(1440px, calc(100vw - 40px))"
      />
      <div className={styles.sourceClip} aria-hidden="true">
        <Image
          className={styles.image}
          src={SECTION_TWO_ARTWORK.source}
          alt=""
          fill
          sizes="(max-width: 767px) calc(100vw - 32px), min(1440px, calc(100vw - 40px))"
        />
      </div>
      <input
        className={styles.range}
        type="range"
        min="0"
        max="100"
        step="1"
        defaultValue={initial}
        aria-label="Reveal the source photograph"
        aria-valuetext={formatComparisonValue(initial)}
        onInput={handleInput}
      />
      <span className={styles.divider} aria-hidden="true">
        <span className={styles.dividerLine} />
        <span className={styles.handle} data-gsap="home-s2-wipe-handle" />
      </span>
    </div>
  );
}
```

- [ ] **Step 5: Run focused tests and verify GREEN**

Run:

```text
npm test -- components/home/sections/photo-rewritten/comparison-frame.test.tsx --run
```

Expected: 1 file and 3 tests pass.

- [ ] **Step 6: Add a source-contract assertion against continuous React state**

Append this test to `comparison-frame.test.tsx` and add `readFileSync` plus `join` imports:

```tsx
it("does not route continuous comparison values through React state", () => {
  const source = readFileSync(
    join(process.cwd(), "components", "home", "sections", "photo-rewritten", "comparison-frame.tsx"),
    "utf8",
  );

  expect(source).not.toMatch(/useState/);
  expect(source).not.toMatch(/from ["']gsap/);
});
```

Run the focused test again and expect all 4 tests to pass.

- [ ] **Step 7: Commit the comparison leaf**

```text
git add -- components/home/sections/photo-rewritten/comparison-frame.tsx components/home/sections/photo-rewritten/comparison-frame.test.tsx components/home/sections/photo-rewritten/photo-rewritten.module.css
git commit -m "feat: add native editorial comparison frame"
```

---

### Task 3: Compose and Style the Editorial Section

**Files:**
- Create: `components/home/sections/photo-rewritten/photo-rewritten.test.tsx`
- Create: `components/home/sections/photo-rewritten/photo-rewritten.tsx`
- Modify: `components/home/sections/photo-rewritten/photo-rewritten.module.css`

**Interfaces:**
- Consumes: `ComparisonFrame` and `SECTION_TWO_ARTWORK`.
- Produces: `PhotoRewritten`, a semantic section with `id="process"` and one `h2`.

- [ ] **Step 1: Write the failing section test**

Create `components/home/sections/photo-rewritten/photo-rewritten.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PhotoRewritten } from "./photo-rewritten";

describe("PhotoRewritten", () => {
  it("presents one editorial proof with the complete hook contract", () => {
    const { container } = render(<PhotoRewritten />);
    const section = screen.getByRole("region", {
      name: "Pixels describe light. Type gives it a voice.",
    });

    expect(section).toHaveAttribute("id", "process");
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Pixels describe light. Type gives it a voice.",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "One photograph, sampled for light and rebuilt as a field of words.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByText("SOURCE PHOTOGRAPH")).toBeInTheDocument();
    expect(screen.getByText("TYPOGRAPHIC FIELD")).toBeInTheDocument();
    expect(
      screen.getByText(
        "The comparison shows a solitary figure beside civic architecture. The left side is the source photograph and the right side is reconstructed from words.",
      ),
    ).toHaveAttribute("id", "section-two-artwork-description");
    expect(
      Array.from(container.querySelectorAll("[data-gsap]")).map((node) =>
        node.getAttribute("data-gsap"),
      ),
    ).toEqual([
      "home-s2-headline",
      "home-s2-body",
      "home-s2-frame",
      "home-s2-wipe-handle",
    ]);
  });
});
```

- [ ] **Step 2: Run the test and verify RED**

Run:

```text
npm test -- components/home/sections/photo-rewritten/photo-rewritten.test.tsx --run
```

Expected: FAIL because `photo-rewritten.tsx` does not exist.

- [ ] **Step 3: Implement the server section**

Create `components/home/sections/photo-rewritten/photo-rewritten.tsx`:

```tsx
import { SECTION_TWO_ARTWORK } from "@/lib/section-two-artwork";

import { ComparisonFrame } from "./comparison-frame";
import styles from "./photo-rewritten.module.css";

export function PhotoRewritten() {
  return (
    <section
      className={styles.root}
      id="process"
      aria-labelledby="section-two-title"
      aria-describedby="section-two-body"
    >
      <div className={styles.copy}>
        <h2
          className={styles.title}
          id="section-two-title"
          data-gsap="home-s2-headline"
        >
          Pixels describe light. Type gives it a voice.
        </h2>
        <p className={styles.body} id="section-two-body" data-gsap="home-s2-body">
          One photograph, sampled for light and rebuilt as a field of words.
        </p>
      </div>
      <figure
        className={styles.figure}
        aria-describedby="section-two-artwork-description"
      >
        <ComparisonFrame />
        <figcaption className={styles.captionRail}>
          <span>SOURCE PHOTOGRAPH</span>
          <span>TYPOGRAPHIC FIELD</span>
        </figcaption>
        <p className={styles.visuallyHidden} id="section-two-artwork-description">
          {SECTION_TWO_ARTWORK.description}
        </p>
      </figure>
    </section>
  );
}
```

- [ ] **Step 4: Complete the Section 2 CSS Module**

Append and reconcile these rules in `photo-rewritten.module.css` without changing the Task 2 comparison mechanics:

```css
.root {
  padding-block: clamp(8rem, 14vw, 13rem) clamp(9rem, 16vw, 15rem);
  overflow: clip;
  background: var(--paper);
}

.copy,
.figure {
  width: min(calc(100% - 40px), 1440px);
  margin-inline: auto;
}

.copy {
  display: grid;
  gap: 28px;
}

.title {
  max-width: 10ch;
  margin: 0;
  font-family: var(--font-cabinet-grotesk), var(--font-switzer), Arial, sans-serif;
  font-size: clamp(4rem, 8vw, 7.75rem);
  font-weight: 700;
  letter-spacing: -0.07em;
  line-height: 0.9;
  text-wrap: balance;
}

.body {
  max-width: 38ch;
  margin: 0;
  color: var(--ink-soft);
  font-size: clamp(1rem, 1.4vw, 1.2rem);
  line-height: 1.55;
}

.figure {
  margin-block: clamp(3rem, 6vw, 6rem) 0;
}

.captionRail {
  display: flex;
  justify-content: space-between;
  gap: 24px;
  margin-top: 16px;
  color: var(--ink-soft);
  font-family: var(--font-azeret-mono), monospace;
  font-size: 0.72rem;
  letter-spacing: 0.08em;
}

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

@media (max-width: 767px) {
  .root {
    padding-block: clamp(6rem, 24vw, 8rem) clamp(7rem, 28vw, 10rem);
  }

  .copy,
  .figure {
    width: calc(100% - 32px);
  }

  .copy {
    gap: 20px;
  }

  .title {
    max-width: 9ch;
    font-size: clamp(3.25rem, 15vw, 5rem);
  }

  .captionRail {
    align-items: flex-start;
    font-size: 0.64rem;
  }

  .captionRail span {
    max-width: 13ch;
  }

  .captionRail span:last-child {
    text-align: right;
  }

  .handle {
    width: 48px;
    height: 48px;
  }
}
```

- [ ] **Step 5: Run Section 2 component tests**

Run:

```text
npm test -- components/home/sections/photo-rewritten --run
```

Expected: comparison and section test files pass.

- [ ] **Step 6: Run the homepage static motion boundary**

Run:

```text
npm test -- components/home/static-motion-boundary.test.ts --run
```

Expected: PASS, proving no GSAP or Motion import entered `components/home/**`.

- [ ] **Step 7: Commit the composed section**

```text
git add -- components/home/sections/photo-rewritten/photo-rewritten.tsx components/home/sections/photo-rewritten/photo-rewritten.test.tsx components/home/sections/photo-rewritten/photo-rewritten.module.css
git commit -m "feat: compose section two editorial proof"
```

---

### Task 4: Integrate Section 2 into the Homepage

**Files:**
- Modify: `app/page.test.tsx`
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: `PhotoRewritten` from Task 3.
- Produces: homepage order `SiteNavigation`, `DistanceHero`, `PhotoRewritten`.

- [ ] **Step 1: Extend the failing homepage test**

Add these assertions inside the existing homepage test after the hero assertions:

```tsx
expect(
  screen.getByRole("heading", {
    level: 2,
    name: "Pixels describe light. Type gives it a voice.",
  }),
).toBeInTheDocument();
expect(screen.getByRole("region", {
  name: "Pixels describe light. Type gives it a voice.",
})).toHaveAttribute("id", "process");

const headings = screen.getAllByRole("heading");
expect(headings.map((heading) => heading.textContent)).toEqual([
  "Every image has a language.",
  "Pixels describe light. Type gives it a voice.",
]);
```

- [ ] **Step 2: Run the homepage test and verify RED**

Run:

```text
npm test -- app/page.test.tsx --run
```

Expected: FAIL because the page has no Section 2 heading or `#process` region yet.

- [ ] **Step 3: Integrate the section**

Update `app/page.tsx`:

```tsx
import { SiteNavigation } from "@/components/home/navigation/site-navigation";
import { DistanceHero } from "@/components/home/sections/distance-hero/distance-hero";
import { PhotoRewritten } from "@/components/home/sections/photo-rewritten/photo-rewritten";

export default function Page() {
  return (
    <main>
      <SiteNavigation />
      <DistanceHero />
      <PhotoRewritten />
    </main>
  );
}
```

- [ ] **Step 4: Run integration and Section 2 tests**

Run:

```text
npm test -- app/page.test.tsx components/home/sections/photo-rewritten lib/section-two-artwork.test.ts --run
```

Expected: all selected files pass.

- [ ] **Step 5: Commit homepage integration**

```text
git add -- app/page.tsx app/page.test.tsx
git commit -m "feat: integrate section two into homepage"
```

---

### Task 5: Verify Responsive, Accessible, and Production Behavior

**Files:**
- Modify only if browser QA reveals a reproducible defect: `components/home/sections/photo-rewritten/photo-rewritten.module.css`
- Modify its matching test first if a defect requires a code change.

**Interfaces:**
- Consumes: the completed Section 2 implementation.
- Produces: verification evidence and, only when necessary, one focused corrective commit.

- [ ] **Step 1: Run the full automated gates**

Run sequentially:

```text
npm test -- --run
npm run lint
npm run typecheck
npm run build
```

Expected: every command exits `0`; no test failure, lint error, type error, or production build error.

- [ ] **Step 2: Start the local production-representative page**

Run:

```text
npm run dev -- -p 3102
```

Open `http://127.0.0.1:3102/` in the in-app browser.

- [ ] **Step 3: Run the viewport matrix**

Check these exact viewports:

```text
360x800
390x844
768x1024
1280x720
1440x900
1920x1080
```

At each viewport record:

- `document.documentElement.scrollWidth - clientWidth` equals `0`;
- both images have `complete === true` and non-zero natural dimensions;
- the range is focusable and updates by pointer and ArrowLeft/ArrowRight;
- `aria-valuetext` matches the visible divider state;
- captions remain outside the image;
- no title, caption, handle, or navigation collision exists;
- Section 1 has no visual regression.

- [ ] **Step 4: Run reduced-motion and no-JavaScript visual checks**

Reduced motion must show the same functional comparison without automatic entrance or inertia. A no-JavaScript load must retain the server-rendered 50/50 frame, copy, and captions.

- [ ] **Step 5: Inspect console output**

Expected: zero page `error` or `warn` logs attributable to Section 2, including hydration, image sizing, controlled/uncontrolled input, and accessibility warnings.

- [ ] **Step 6: Apply evidence-backed corrections only when required**

For each defect, write or update a focused test first, verify RED, make the smallest CSS or component correction within the allowed files, verify GREEN, and repeat only the affected browser viewport before rerunning all gates.

- [ ] **Step 7: Commit a QA correction only if files changed**

```text
git add -- components/home/sections/photo-rewritten/photo-rewritten.module.css components/home/sections/photo-rewritten/*.test.tsx
git commit -m "fix: refine section two responsive comparison"
```

Skip this commit when QA requires no code change.

- [ ] **Step 8: Confirm workspace isolation**

Run:

```text
git status --short
```

Expected: only the pre-existing `.claude/` worktree directory may appear untracked. No Claude-owned file, generated `next-env.d.ts`, temporary screenshot, or build artifact is staged.
