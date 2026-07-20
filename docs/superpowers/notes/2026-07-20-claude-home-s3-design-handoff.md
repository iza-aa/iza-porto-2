```text
HANDOFF
Agent: Claude
Task ID: CLAUDE-HOME-S3-DESIGN-03
Workspace: D:\iza-porto-2\.claude\worktrees\docs+gsap-motion-mapping
Branch: worktree-docs+gsap-motion-mapping

Deliverable:
docs/superpowers/specs/2026-07-20-section-3-live-field-assembly-design.md

Key decisions made in this pass, versus the earlier research doc:
1. Rejected the research doc's "sampleGrid + buildGlyphField on every
   onUpdate tick" proposal after reading the actual engine source
   (engine/sample-grid.ts, engine/glyph-field.ts, engine/render-field.ts,
   read-only). sampleGrid()'s cost scales with source image resolution
   and bakes tone into the pixel scan; buildGlyphField() is cheap
   (array.map over already-sampled cells); renderGlyphField() is the
   second expensive step because it reassigns context.font per cell.
2. Chosen architecture: precompute sampleGrid() exactly once per
   section mount at a fixed column count (recommended: 84, matching the
   studio's own default), then interpolate only buildGlyphField()'s
   cheap settings (edgeEmphasis, threshold, softness) during scroll.
   renderGlyphField() calls are additionally quantized to 48 discrete
   steps across the scrub range rather than tied to every onUpdate tick,
   because its per-cell font-state churn was judged not safe to assume
   free without a benchmark.
3. No frame-rate number is asserted. Section 6 of the spec defines
   measurable per-function budgets (sampleGrid <40ms once,
   buildGlyphField <2ms/step, renderGlyphField <8ms/step) and a
   benchmark protocol (performance.now() timing on a representative
   laptop and a throttled mobile CPU profile, p50/p95 over 100+ calls)
   that must run before implementation begins.
4. Column count and grid resolution are fixed for the entire sequence
   and never change with scroll or resize, because there is no cheap
   way to grow a coarse sample grid into a finer one without
   re-sampling — this directly closes the performance gap the research
   doc left open.
5. Failure model: canvas failure, ScrollTrigger unavailability, and
   reduced motion all resolve to one shared static fallback <img>,
   which is also the permanent no-JavaScript presentation (always
   present in markup, never removed speculatively).
6. Mobile gets zero live engine calls at scroll time — four
   pre-rendered static frames instead, generated offline from the same
   engine functions at the four fixed progress checkpoints so they stay
   pixel-consistent with the live canvas.

Remaining risks (recommended decisions given, not left as TBD, per
section 15 of the spec):
1. Which source image the live sequence uses — recommended reusing
   Section 1's hero asset for narrative continuity; final choice belongs
   to whoever owns Section 1's asset pipeline.
2. The 48-step quantization count is a starting value pending the
   section 6 benchmark's actual headroom.
3. Whether ScrollToPlugin's jump-to-label needs an explicit
   killTweensOf call to avoid fighting an in-flight scrub — flagged for
   verification during implementation planning, not assumed.
4. Fallback/mobile snapshot asset production is specified (generate
   offline from the real engine at the four checkpoints) but not yet
   scheduled against Section 3's content pipeline.

Confirmation: no production code was changed. No file under app/**,
components/**, engine/**, lib/**, public/**, scripts/**, no
package.json/package-lock.json, no next.config.*, no app/globals.css,
no PROJECT_BLUEPRINT.md, no existing motion-mapping spec, no Section 3
research doc, and no Section 1/Section 2 file was modified. No
dependency was installed. Only the two paths this task was scoped to
own were touched.

git diff --name-only against the prior commit is limited to:
docs/superpowers/specs/2026-07-20-section-3-live-field-assembly-design.md
docs/superpowers/notes/2026-07-20-claude-home-s3-design-handoff.md

Next step: Codex and the user review
docs/superpowers/specs/2026-07-20-section-3-live-field-assembly-design.md.
Implementation remains blocked until that review is complete, per this
task's definition of done.
```
