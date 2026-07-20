# TYPEFIELD Codex and Claude Parallel Work Protocol

Status: Approved coordination design

Date: 2026-07-20

Primary integration branch: `feat/home-section-1`

Codex workspace: `D:\iza-porto-2`

Claude workspace:
`D:\iza-porto-2\.claude\worktrees\docs+gsap-motion-mapping`

Claude branch: `worktree-docs+gsap-motion-mapping`

## 1. Purpose

This document defines one parallel work round with non-overlapping ownership.
Codex continues the homepage. Claude adds GSAP motion to the existing studio.
Both agents can work at the same time without editing the same production
files.

The approved model is domain isolation:

- Codex owns the static foundation for Homepage Section 2.
- Claude owns GSAP motion for studio elements that already exist.
- Codex is the only integration owner.
- Shared files are protected and require an explicit change request.

This protocol coordinates work. It does not replace the product blueprint,
the GSAP motion map, or the feature-specific implementation plans each agent
must follow.

## 2. Baseline and provenance

At the time this protocol was written:

- Codex HEAD: `ad6f774` on `feat/home-section-1`.
- Claude HEAD: `f12ac57` on `worktree-docs+gsap-motion-mapping`.
- Claude's worktree contains an uncommitted generated change to
  `next-env.d.ts`. Claude must restore that generated change before staging
  any feature work and must not include it in a commit.
- The existing Claude commits through `cf0dcaf` have already been integrated
  into the Codex branch through equivalent cherry-picked commits.
- Future integration must include only Claude commits created after
  `f12ac57`.

The two branches do not share identical commit IDs for the already-integrated
documentation and font work. Merging the whole Claude branch would duplicate
history and risk conflicts. Integration therefore uses targeted cherry-picks
only.

## 3. Parallel round summary

| Agent | Task ID | Domain | May edit dependency files | Integration authority |
|---|---|---|---|---|
| Codex | `CODEX-HOME-S2-STATIC-01` | Homepage Section 2 static foundation | No | Yes |
| Claude | `CLAUDE-STUDIO-GSAP-01` | Existing studio GSAP motion | Yes, `gsap` only | No |

The tasks are independent by design. Codex does not need GSAP to complete the
Section 2 static foundation. Claude does not need any Section 1 or Section 2
homepage file to animate the studio.

## 4. Codex task: `CODEX-HOME-S2-STATIC-01`

### Objective

Design and build the static, accessible, responsive foundation for Homepage
Section 2, “A Photograph, Rewritten.” The section explains the product premise
through one shared source/output frame and prepares stable hooks for a future
GSAP comparison interaction.

### Product source of truth

- `PROJECT_BLUEPRINT.md`, Section 2.
- `docs/superpowers/specs/2026-07-19-gsap-motion-mapping-design.md`, Section
  3.3.
- The approved brand tokens and self-hosted typography already present in the
  main branch.

### Required workflow

1. Run the Section 2 brainstorming and design-spec workflow.
2. Obtain user approval for the Section 2 design spec.
3. Write a detailed Section 2 implementation plan.
4. Implement the plan with tests.
5. Run desktop and mobile browser QA.
6. Commit in small, reviewable units.

Approval of this coordination protocol is not approval of an unreviewed
Section 2 visual design.

### Codex-owned paths

Codex may create or modify only these task paths:

```text
app/page.tsx
app/page.test.tsx
components/home/sections/photo-rewritten/**
lib/section-two-artwork.ts
lib/section-two-artwork.test.ts
public/artworks/section-2/**
docs/superpowers/specs/2026-07-20-section-2-*.md
docs/superpowers/plans/2026-07-20-section-2-*.md
```

If an index or barrel file under `components/home/**` becomes necessary,
Codex may add it because Codex owns the complete homepage component tree.

### Required deliverables

- A semantic Section 2 component with one section heading.
- Copy no longer than the blueprint permits.
- A source and typographic-output pair sharing one frame.
- An accessible comparison-control foundation with a clear non-JavaScript
  reading order.
- Stable `data-gsap` hooks matching the Section 2 motion map.
- CSS-module styling with no global selector additions.
- Explicit desktop and mobile layouts.
- Reduced-motion-safe static output.
- Component tests, source-contract tests, and homepage integration tests.
- Browser QA at the same four approved viewports used for Section 1:
  `1280x720`, `1440x900`, `390x844`, and `360x800`.

The required Section 2 hooks are:

```text
home-s2-headline
home-s2-body
home-s2-frame
home-s2-wipe-handle
```

Hover, focus, and drag are states of the wipe handle, not extra duplicate DOM
nodes.

### Codex non-goals

Codex must not implement any of the following during this round:

- GSAP, Draggable, InertiaPlugin, or ScrollTrigger behavior.
- Homepage Section 1 motion.
- Homepage Section 3 or later sections.
- Studio animation or studio controls.
- Global cursor, loader, ScrollSmoother, or route transitions.
- Changes to the rendering engine.
- Dependency installation.

### Codex acceptance criteria

- Section 2 follows Section 1 in `app/page.tsx`.
- Section 1 remains visually and functionally unchanged.
- Section 2 remains understandable with all JavaScript animation absent.
- Images have non-zero intrinsic dimensions and no layout shift that obscures
  the copy.
- The comparison control is keyboard discoverable and has an accessible name.
- No horizontal overflow appears at any approved viewport.
- `components/home/**` still contains no GSAP or Motion import during this
  static phase.
- The full test, lint, typecheck, and production build gates pass.

## 5. Claude task: `CLAUDE-STUDIO-GSAP-01`

### Objective

Install GSAP and add carefully scoped motion to studio elements that already
exist. The implementation must not add new generator capabilities or alter the
rendering engine.

### Product source of truth

- `docs/superpowers/specs/2026-07-19-gsap-motion-mapping-design.md`, Section
  4, but only rows marked as built.
- Existing behavior and tests in `components/studio/**`.
- Existing reduced-motion and accessibility rules.

### Claude-owned paths

Claude may modify:

```text
components/studio/generator-studio.tsx
components/studio/generator-studio.test.tsx
components/studio/field-canvas.tsx
components/studio/field-canvas.test.tsx
components/studio/studio-motion.ts
components/studio/studio-motion.test.ts
components/studio/*.module.css
package.json
package-lock.json
docs/superpowers/plans/2026-07-20-studio-gsap-motion.md
docs/superpowers/notes/2026-07-20-studio-gsap-handoff.md
```

Claude may choose a different narrowly named helper or test file inside
`components/studio/**`. That does not expand ownership beyond the studio.

### Dependency ownership

Claude is the sole owner of dependency files during this round.

- Add `gsap` only.
- Do not add `motion`, `framer-motion`, `@gsap/react`, Lenis, or another
  animation or scrolling package.
- Do not upgrade unrelated dependencies.
- Do not reformat the complete lockfile beyond changes produced by the
  package manager.
- Put the dependency installation in its own commit.

### Existing elements Claude may animate

Claude may add motion and exact `data-gsap` hooks for:

```text
studio-preview-stage
studio-preview-empty
studio-preview-canvas
studio-preview-loading
studio-upload-control
studio-upload-input-focus
studio-upload-error
studio-phrase-control
studio-control-density
studio-control-contrast
studio-control-invert
studio-privacy-note
```

### Required implementation behavior

- Scope animation creation to the studio root with `gsap.context()`.
- Call `.revert()` during effect cleanup.
- Be safe under React Strict Mode remount behavior.
- Use one route-mount entrance timeline for existing studio groups.
- Keep loading, empty, canvas-ready, and error transitions scoped to their
  own state changes.
- Preserve React as the owner of application state. GSAP owns presentation
  only.
- Give each transform or opacity property one animation owner.
- Preserve canvas rendering and bitmap cleanup behavior.
- Implement an explicit reduced-motion branch with visible end states and no
  entrance timeline.
- Do not attach raw scroll listeners.
- Do not add ScrollTrigger, ScrollSmoother, Draggable, InertiaPlugin, Flip, or
  a custom cursor in this task. None is required for the currently built
  studio elements.
- Do not hide actionable controls before JavaScript initializes.
- Avoid a flash of invisible content during hydration.

### Claude testing requirements

- Update component tests to verify every allowed `data-gsap` hook.
- Add a source or mock-based contract proving `gsap.context()` cleanup.
- Verify loading, success, error, and empty states retain their existing
  accessible text and roles.
- Verify reduced motion produces a complete, usable studio.
- Run the full existing test suite, lint, typecheck, and build.
- Browser-check `/create` at one desktop and one mobile viewport.
- Report all warnings, even when tests pass.

### Claude non-goals

Claude must not build or modify:

- Crop and focal-point tools.
- Zoom or before/after controls.
- Export flows or spinners.
- Mobile settings sheets or sticky export bars.
- New glyph, spacing, threshold, edge, or color controls.
- Homepage motion or homepage sections.
- Global animation infrastructure.
- The image-processing or glyph-rendering engine.

## 6. Ownership matrix

| Path or domain | Codex | Claude | Rule |
|---|---:|---:|---|
| `components/home/**` | Owner | Forbidden | Homepage belongs to Codex |
| `public/artworks/section-2/**` | Owner | Forbidden | Section 2 assets belong to Codex |
| `app/page.tsx` | Owner | Forbidden | Homepage composition belongs to Codex |
| `components/studio/**` | Forbidden | Owner | Studio motion belongs to Claude |
| `package.json` | Forbidden | Owner | Claude installs `gsap` only |
| `package-lock.json` | Forbidden | Owner | Same dependency owner |
| `app/create/page.tsx` | Protected | Protected | Change request required |
| `app/globals.css` | Protected | Protected | No edits during this round |
| `app/layout.tsx` | Protected | Protected | No global motion wiring yet |
| `PROJECT_BLUEPRINT.md` | Protected | Protected | Product contract is frozen |
| GSAP motion-mapping spec | Protected | Protected | Add separate notes instead |
| `engine/**` | Protected | Protected | Engine behavior is out of scope |
| `lib/design-tokens.*` | Protected | Protected | Tokens are frozen |
| `vitest.config.ts` | Protected | Protected | Shared test config is frozen |
| `eslint.config.mjs` | Protected | Protected | Shared lint config is frozen |
| `tsconfig.json` | Protected | Protected | Shared compiler config is frozen |
| `next-env.d.ts` | Generated | Generated | Never intentionally edit or commit |
| `.claude/**` | Forbidden | Worktree infrastructure | Never stage from the main checkout |

“Protected” means neither agent may edit the file without first sending a
shared-file change request and receiving approval from the user or integration
owner.

## 7. Shared-file change-request protocol

If an agent believes a protected file is necessary, it must stop before
editing and send this exact information:

```text
SHARED FILE REQUEST
Agent:
Task ID:
Requested file:
Why the owned files are insufficient:
Smallest proposed change:
Expected downstream effect:
Tests that will prove safety:
```

The integration owner decides whether to:

1. Reject the request and provide an owned-path alternative.
2. Make the shared change on the main branch.
3. Temporarily transfer ownership of the exact file.

No response means no approval.

## 8. Git and worktree restrictions

### Both agents

- Work only on the assigned branch and workspace.
- Never edit the other agent's worktree directly.
- Never use `git add .`, `git add -A`, or a broad glob.
- Stage exact, reviewed paths only.
- Never use `git reset --hard`, `git checkout -- <path>`, force-push, or
  destructive cleanup.
- Never rebase, merge, delete, or rename the other agent's branch.
- Never commit `.next/**`, `coverage/**`, temporary screenshots, generated
  browser artifacts, or `next-env.d.ts` churn.
- Do not push, open a pull request, or merge without user authorization.
- Do not amend or squash another agent's commits.
- Keep commits atomic and scoped to one reason for change.
- Do not spawn or delegate to another agent without user approval and an
  ownership update to this protocol.

### Claude-specific Git rules

- Continue only in the existing isolated worktree.
- First restore the generated `next-env.d.ts` import to
  `./.next/types/routes.d.ts` without including that file in any feature
  commit.
- Treat `f12ac57` as the handoff baseline.
- Report only new commits after `f12ac57`.
- Do not merge `feat/home-section-1` into the Claude branch during this round.

### Codex-specific Git rules

- Stay on `feat/home-section-1`.
- Never stage `.claude/**` from the main checkout.
- Codex alone performs cherry-picks and conflict resolution.
- Codex must inspect every Claude diff before integration.

## 9. Commit structure

Recommended Codex commits:

```text
docs: define section two static experience
docs: plan section two static implementation
feat: add section two comparison artwork
feat: build the photo rewritten section
feat: integrate homepage section two
test: verify section two responsive behavior
```

Recommended Claude commits:

```text
chore: add gsap studio dependency
test: define the studio motion contract
feat: add scoped gsap motion to the studio
test: verify studio motion accessibility and cleanup
docs: hand off studio gsap implementation
```

Commit boundaries may be combined when a change is genuinely too small to
stand alone, but dependency installation must remain separate.

## 10. Integration protocol

Codex integrates Claude's work only after Claude sends a complete handoff.

1. Record the Codex branch HEAD and confirm only `.claude/` is untracked.
2. Review each Claude commit after `f12ac57` with `git show --stat` and
   `git show`.
3. Reject any commit containing protected or unrelated paths.
4. Cherry-pick the dependency commit first.
5. Run install consistency, lint, and typecheck.
6. Cherry-pick studio commits in chronological order.
7. Resolve no conflict by blindly choosing “ours” or “theirs.” Inspect the
   current production file and preserve both valid intents.
8. Run the complete verification gate.
9. Browser-check the integrated homepage and studio.
10. Report the integrated commit IDs and any deviations from Claude's patch.

If an unexpected conflict touches a protected file, abort the cherry-pick and
return to the change-request protocol.

## 11. Required handoff format

Each agent must end with a handoff containing:

```text
HANDOFF
Agent:
Task ID:
Workspace:
Branch:
Baseline SHA:
Final SHA:
New commits in chronological order:
Files changed:
Files deliberately not changed:
Tests run and exact results:
Browser viewports checked:
Reduced-motion result:
Known limitations:
Protected-file requests:
Potential integration conflicts:
Recommended cherry-pick order:
Next safe task:
```

A statement such as “done” without commit IDs and verification evidence is not
a valid handoff.

## 12. Verification gates

Before either agent reports completion:

```powershell
npm run test:run
npm run lint
npm run typecheck
npm run build
git diff --check
git status --short
```

Expected repository-wide result after integration:

- All tests pass with zero failures.
- Lint and TypeScript exit with code 0.
- Production build statically generates `/` and `/create`.
- No console errors occur on either route.
- No protected file changed without approval.
- No Motion or Framer Motion import exists.
- Homepage motion boundary remains static until its dedicated motion phase.
- Studio reduced-motion mode remains fully usable.

## 13. Stop conditions

An agent must stop and request coordination when any of these occurs:

- An owned-path solution appears to require a protected file.
- The baseline test suite fails before task code is added.
- A dependency other than `gsap` appears necessary.
- A new product control or capability appears necessary.
- The same file was changed by both agents.
- The branch or worktree HEAD changes unexpectedly.
- A test requires weakening an existing accessibility expectation.
- Reduced motion cannot reach a complete visible end state.
- A conflict cannot be resolved without guessing product intent.
- Work would exceed the task's explicit non-goals.

Stopping under these conditions is correct behavior, not failure.

## 14. Security and data restrictions

- Do not upload user photographs or generated assets to third-party services.
- Do not add analytics, telemetry, cookies, or remote logging.
- Do not read or expose secrets, browser storage, environment files, or Git
  credentials.
- Keep studio image processing local to the browser.
- Do not introduce network requests into generator runtime code.
- Do not weaken file validation or accessibility to simplify animation.

## 15. Copy-ready task for Codex

```text
Task ID: CODEX-HOME-S2-STATIC-01

Build the static foundation for Homepage Section 2, “A Photograph,
Rewritten,” on feat/home-section-1. First run the design-spec and planning
workflow; do not implement before user approval of the Section 2 design.

Own only app/page.tsx, app/page.test.tsx,
components/home/sections/photo-rewritten/**, lib/section-two-artwork.*,
public/artworks/section-2/**, and uniquely named Section 2 spec/plan docs.

Do not edit components/studio/**, dependency files, globals, layout, engine,
shared config, blueprint, or the GSAP motion map. Do not add GSAP yet.

Deliver semantic copy, source/output artwork in one frame, an accessible
comparison-control foundation, exact Section 2 data-gsap hooks, responsive
CSS modules, tests, four-viewport QA, and a complete handoff.
```

## 16. Copy-ready task for Claude

```text
Task ID: CLAUDE-STUDIO-GSAP-01

Work only in
D:\iza-porto-2\.claude\worktrees\docs+gsap-motion-mapping on branch
worktree-docs+gsap-motion-mapping. Treat f12ac57 as the baseline and report
only new commits after it. Remove generated next-env.d.ts churn before
staging.

Install gsap only, in a dedicated dependency commit. Add scoped GSAP motion
only to studio elements that already exist in components/studio/**. Use
gsap.context() with cleanup, Strict Mode-safe effects, explicit reduced-motion
end states, presentation-only ownership, exact data-gsap hooks, component
tests, full verification, and desktop/mobile browser QA.

Do not implement unbuilt controls, Draggable, ScrollTrigger, ScrollSmoother,
global motion, homepage motion, or engine changes. Do not edit app/page.tsx,
components/home/**, app/globals.css, app/layout.tsx, app/create/page.tsx,
PROJECT_BLUEPRINT.md, the main GSAP motion map, shared config, or engine/**.

If a protected file appears necessary, stop and send a SHARED FILE REQUEST.
Do not merge the whole branch. End with the required HANDOFF format and an
ordered list of commits for Codex to cherry-pick.
```

## 17. Definition of complete

This parallel round is complete only when:

- Codex has an approved, verified Section 2 static implementation.
- Claude has a verified studio-motion implementation limited to existing
  controls and states.
- Claude's accepted commits have been cherry-picked by Codex.
- The integrated branch passes the complete verification gate.
- Homepage and studio visual QA both pass.
- No protected-file exception remains unresolved.
