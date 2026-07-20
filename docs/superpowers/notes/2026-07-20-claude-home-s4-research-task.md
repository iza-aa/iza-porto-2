# Claude Task - Homepage Section 4 Motion Research

Task ID: `CLAUDE-HOME-S4-MOTION-RESEARCH-04`

Owner: Claude, working only in the existing isolated worktree and branch
`worktree-docs+gsap-motion-mapping`.

## Objective

Research the best product-specific interaction and motion direction for
Homepage Section 4, “Words Change the Image.” The result must explain how three
text sources visibly change one typographic artwork while remaining distinct
from Sections 1, 2, and 3.

This is research only. Do not write a design spec, implementation plan,
component, asset, benchmark harness, or production code.

## Required Inputs

Read completely before research:

1. `PROJECT_BLUEPRINT.md`, especially Section 4 and the global performance,
   accessibility, mobile, and reduced-motion requirements.
2. `docs/superpowers/specs/2026-07-19-gsap-motion-mapping-design.md`, especially
   the global rules and Section 3.5.
3. `docs/superpowers/specs/2026-07-20-section-3-live-field-assembly-design.md`
   from Codex branch `feat/home-section-1` using `git show`, because the root
   branch contains two corrections not present in Claude's branch.
4. The read-only engine interfaces under `engine/**`.
5. The read-only studio text-source and canvas integration under
   `components/studio/**`.

Use the current hero artwork language correctly: the approved subject is a
solitary figure beside weathered civic architecture, not the retired portrait.

## Questions the Research Must Resolve

1. What exactly changes on the canvas when selecting:
   - one repeated word;
   - one short personal sentence;
   - one varied character ramp?
2. Which parts use the real TYPEFIELD engine, and which parts are only motion
   feedback?
3. The existing motion map assigns both `Flip` and `ScrambleTextPlugin` to this
   section. Does that produce one coherent signature or two competing tricks?
   Recommend one hierarchy and reject unnecessary motion.
4. `ScrambleTextPlugin` animates DOM text, not canvas pixels. Define the honest
   relationship between a scrambling text-source label and the canvas re-render
   so the page never pretends ScrambleText performs the actual image conversion.
5. Should the selector be tabs, a native radio group, or buttons with another
   state model? Evaluate pointer, keyboard, screen reader, no-JS, and reduced
   motion behavior.
6. Can the canvas re-render fast enough on each discrete selection without a
   worker? Ground the answer in existing engine code and propose a measurable
   verification step. Do not invent frame-rate results.
7. How should the section degrade on mobile and when canvas initialization or
   GSAP registration fails?
8. How does the composition remain an interactive typographic specimen rather
   than becoming a three-card feature row or dashboard control panel?
9. Which exact `data-gsap` hooks should survive, change, or be removed from the
   existing motion map?
10. What prevents this interaction from resembling the Section 2 comparison or
    Section 3 live field assembly?

## Research Requirements

- Use official current GSAP documentation for `ScrambleTextPlugin`, `Flip`,
  cleanup, and `gsap.matchMedia()` claims.
- Treat `ScrollTrigger.matchMedia()` as deprecated. Use `gsap.matchMedia()` in
  all recommendations.
- Use repository source code as the authority for engine capability.
- Survey current GSAP showcase, Codrops, and Awwwards examples for visual and
  interaction direction, but do not use them as API authority.
- Identify at least three plausible approaches, compare their tradeoffs, and
  recommend exactly one.
- Explicitly reject decorative motion that cannot be explained as hierarchy,
  feedback, storytelling, or state transition.
- Define measurable performance and accessibility checks for a later design
  spec.

## Required Deliverables

Create exactly:

```text
docs/superpowers/research/2026-07-20-home-section-4-motion-research.md
docs/superpowers/notes/2026-07-20-claude-home-s4-research-handoff.md
```

The research document must contain:

- verified sources with direct links;
- current repository capability audit;
- three candidate interaction directions;
- a scored comparison across product clarity, distinctiveness, performance,
  accessibility, mobile behavior, and signature collision;
- one recommended direction;
- desktop, tablet, mobile, reduced-motion, no-JS, and failure behavior;
- proposed data flow from selector to canvas render;
- GSAP ownership and cleanup recommendation;
- proposed hook reconciliation table;
- techniques rejected and why;
- unanswered risks with recommended decisions, not `TBD`;
- an implementation-readiness checklist.

## File Ownership and Restrictions

Claude may create only the two deliverables above. Everything else is
read-only.

Specifically forbidden:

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
all existing specs, plans, research documents, and handoff notes
all Section 1, Section 2, and Section 3 files
```

Do not merge, rebase, cherry-pick, push, install dependencies, delete branches,
or modify Codex's root checkout. Do not start implementation after research.

## Validation and Handoff

Before committing:

1. scan for `TBD`, `TODO`, placeholders, invented APIs, deprecated
   `ScrollTrigger.matchMedia()`, and references to the retired portrait;
2. verify every technical API claim against an official source or repository
   code;
3. verify `git diff --name-only` contains only the two allowed paths;
4. commit with `docs: research section four text source motion`;
5. write the handoff with the commit hash, recommendation, rejected approaches,
   risks, and confirmation that no production code changed;
6. leave the worktree clean and report the final commit hash to Codex.

Definition of done: Codex can turn the selected direction into a future design
spec without repeating the research, while Section 2 implementation continues
independently.
