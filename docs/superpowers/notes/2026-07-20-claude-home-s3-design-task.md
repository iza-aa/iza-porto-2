# Claude Task — Homepage Section 3 Design

Task ID: `CLAUDE-HOME-S3-DESIGN-03`

Owner: Claude, working only in the existing isolated worktree and branch
`worktree-docs+gsap-motion-mapping`.

## Objective

Convert the completed Section 3 research at
`docs/superpowers/research/2026-07-20-home-section-3-motion-research.md` into a
formal, implementation-ready design candidate for Homepage Section 3, “How the
Image Becomes Type.” The design must make TYPEFIELD's real transformation
credible, distinctive, accessible, and performant enough for an
Awwwards-caliber portfolio.

This is a design task only. Do not implement the section and do not write an
implementation plan yet. Codex and the user must approve the written design
before planning or production work begins.

## Required Inputs

Read these sources completely before writing:

1. `PROJECT_BLUEPRINT.md`, especially Sections 3, 7, 9, 13, 14, and 15.
2. `docs/superpowers/research/2026-07-20-home-section-3-motion-research.md`.
3. `docs/superpowers/specs/2026-07-19-gsap-motion-mapping-design.md`, especially
   global rules and Section 3.4.
4. `docs/superpowers/specs/2026-07-20-codex-claude-parallel-work-protocol-design.md`.
5. Existing engine interfaces under `engine/**` and the studio integration under
   `components/studio/**`, read-only, to ensure every proposed interface exists.

## Critical Design Review

Treat the research document as evidence, not as an automatically approved
solution. In particular, challenge the proposal to run `sampleGrid` and
`buildGlyphField` on every `ScrollTrigger.onUpdate` tick. The final design must
choose and justify one of these architectures:

1. precompute stable sampling data once and interpolate only cheap render-state
   values during scroll;
2. quantize scroll into a bounded number of cached engine states;
3. prove with a reproducible benchmark that full live recomputation stays
   within the frame budget.

Do not claim 60 fps without evidence. Set measurable budgets for desktop,
tablet, mobile degradation, memory, resize behavior, and recovery from engine
or GSAP failure.

## Required Deliverable

Create exactly:

`docs/superpowers/specs/2026-07-20-section-3-live-field-assembly-design.md`

The spec must contain:

- purpose and visitor takeaway;
- approved working copy and the four verb labels;
- desktop, tablet, mobile, and reduced-motion compositions;
- a numbered entrance/pin/exit sequence;
- the chosen canvas data flow and exact existing engine interfaces consumed;
- performance budgets and a benchmark protocol;
- accessibility semantics, keyboard skip behavior, and canvas description;
- failure and no-JavaScript fallbacks;
- exact component boundaries and proposed file tree;
- exact `data-gsap` hook contract;
- GSAP plugin ownership and cleanup rules;
- a reconciliation table showing which rows in the older motion-mapping spec
  would need amendment after approval;
- explicit non-goals;
- acceptance criteria;
- unresolved risks, with a recommended decision for each rather than `TBD`.

Use only primary sources for technical claims. Cite the official GSAP docs and
existing repository interfaces close to the claims they support. Awwwards and
Codrops may support visual-direction observations but not API assertions.

## File Ownership and Restrictions

Claude may create or modify only:

```text
docs/superpowers/specs/2026-07-20-section-3-live-field-assembly-design.md
docs/superpowers/notes/2026-07-20-claude-home-s3-design-handoff.md
```

Everything else is read-only. Specifically forbidden:

```text
app/**
components/**
engine/**
lib/**
public/**
scripts/**
package.json
package-lock.json
next.config.*
app/globals.css
PROJECT_BLUEPRINT.md
docs/superpowers/specs/2026-07-19-gsap-motion-mapping-design.md
docs/superpowers/research/2026-07-20-home-section-3-motion-research.md
any Section 1 or Section 2 spec, plan, component, test, or asset
```

Do not merge, rebase, cherry-pick, push, delete a branch, or edit Codex's root
checkout. Do not install dependencies. Temporary benchmark files, if needed,
must stay outside the repository and must not survive the task.

## Validation and Handoff

Before committing:

1. scan the spec for `TBD`, `TODO`, placeholders, contradictory breakpoints, and
   interfaces that do not exist in the repository;
2. verify `git diff --name-only` contains only the two allowed paths;
3. commit with `docs: specify section three live field assembly`;
4. write the handoff note with the commit hash, decisions, remaining risks, and
   an explicit statement that no production code was changed;
5. leave the worktree clean and report the final commit hashes to Codex.

Definition of done: Codex can review the design without reverse-engineering any
assumption, and implementation remains blocked pending user approval.
