# Studio GSAP Motion — Implementation Plan

Task ID: `CLAUDE-STUDIO-GSAP-01`
Scope: `components/studio/**` only, per
`docs/superpowers/specs/2026-07-20-codex-claude-parallel-work-protocol-design.md`
section 5.

## Source of truth

`docs/superpowers/specs/2026-07-19-gsap-motion-mapping-design.md` section 4,
rows marked "Built" or "Built, needs motion added" only:

```
studio-preview-stage    studio-upload-control       studio-control-density
studio-preview-empty    studio-upload-input-focus   studio-control-contrast
studio-preview-canvas   studio-upload-error         studio-control-invert
studio-preview-loading  studio-phrase-control       studio-privacy-note
```

No crop tool, zoom, before/after, export, or mobile sheet — those rows are
"Not built yet" in the source doc and are explicit non-goals here.

## Files

- `components/studio/studio-motion.ts` (new) — the only place GSAP is
  imported. Exports `useStudioMotion` (route-mount entrance timeline +
  state-transition tweens) and `prefersReducedMotion` (feature-detected,
  does not assume `window.matchMedia` exists so it is jsdom-safe).
- `components/studio/generator-studio.tsx` — add `data-gsap` attributes,
  call `useStudioMotion`, add focus tween for the upload label.
- `components/studio/field-canvas.tsx` — add `data-gsap="studio-preview-
  canvas"` on the `<canvas>` element itself; no behavior change to
  rendering.
- `components/studio/studio-motion.test.ts` (new) — contract tests.
- `components/studio/generator-studio.test.tsx` — extend with hook and
  reduced-motion assertions.
- `package.json` / `package-lock.json` — add `gsap`, its own commit.

## Motion design

**Entrance (route mount, one timeline):** stage fades in first, then
upload control, phrase control, the three existing controls (density,
contrast, invert) staggered, then the privacy note. Reduced motion skips
the timeline entirely and sets every hook to its visible end state with
`gsap.set()` — no tween created, matching global rule 8 in the main motion
map (documented there for site-wide reference; this task does not edit
that file, it just follows the already-approved rule for these elements).

**State transitions (react to `phase` derived from existing component
state, not new state):**
- `empty -> loading`: `studio-preview-empty` fades out, `studio-preview-
  loading` fades in and pulses (`yoyo`, `repeat: -1`) while `loading` is
  true; the pulse is killed the instant `loading` becomes false.
- `loading -> ready`: `studio-preview-canvas` fades in.
- `ready -> empty` (user clears the file input): reverse of the above.
- `error` (independent of phase): `studio-upload-error` gets a short
  shake-in, matching the shake pattern in the main motion map's studio
  table. This is the only element outside the entrance timeline and the
  phase-transition group.

**Focus feedback:** `studio-upload-input-focus` (the label) tweens color
on the file input's native `focus`/`blur` events, a two-line `gsap.to`
call directly in `generator-studio.tsx`, not routed through the hook —
too small to warrant its own timeline.

All of the above only ever touches `opacity`/`autoAlpha` and small
`x`/`y` offsets on elements that already exist. No layout-affecting
property is animated, so canvas rendering and bitmap cleanup are
unaffected.

## Cleanup and Strict Mode

`useStudioMotion` creates its GSAP work inside `gsap.context(fn, rootRef)`
and returns `() => ctx.revert()` from every `useEffect`. Strict Mode
double-invokes effects in development; `revert()` is idempotent and safe
to call on an already-reverted context, so a mount-unmount-mount cycle
produces no leaked tweens. The contract test asserts this by spying on
`gsap.context` and confirming `revert` is called exactly once per real
unmount.

## Test plan

1. `studio-motion.test.ts`: `prefersReducedMotion()` returns `false` when
   `window.matchMedia` is undefined (jsdom default) and reads
   `matches` correctly when it is defined. `useStudioMotion` (via a
   throwaway test component) calls `gsap.context` on mount and the
   returned context's `revert` on unmount.
2. `generator-studio.test.tsx`: every one of the twelve `data-gsap`
   attributes above is present exactly once. Existing accessibility
   assertions (labels, `role="alert"`, `role="img"` names) still pass
   unchanged — motion must not alter the accessible tree.
3. Reduced motion: with `window.matchMedia` stubbed to
   `{ matches: true }`, the studio renders with every hook already at
   `autoAlpha: 1` (queried via computed style) and no entrance timeline
   artifacts.

## Verification gate

`npm run test:run`, `npm run lint`, `npm run typecheck`, `npm run build`,
`git diff --check`, `git status --short` — all must pass before handoff,
per protocol section 12.
