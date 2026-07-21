# IZA BLANK — Site Design Spec

Status: proposed (pending user review)
Supersedes: `PROJECT_BLUEPRINT.md` (image-to-typography premise), `docs/superpowers/specs/2026-07-19-gsap-motion-mapping-design.md` (per-section content, not its GSAP methodology rules), `docs/superpowers/specs/2026-07-20-section-3-live-field-assembly-design.md`, `docs/superpowers/plans/2026-07-20-typefield-master-build-plan.md`. Those docs describe a 2D image-to-ASCII-typography generator that no longer exists as the product. Retained: the GSAP methodology rules (one signature technique per section, `gsap.context()`/`gsap.matchMedia()` scoping, `data-gsap` hook convention, `autoAlpha` vs `opacity` accessibility rule, reduced-motion requirement) — those are implementation discipline, not content, and carry forward unchanged.

## 0. Why this pivot

Research during this brainstorm found every existing "AI blind-box / designer-toy generator" (MyShell, Aragon, Fotor, imagine.art's "AI Labubu Doll Generator") is a 2D photo-to-image tool — upload a photo, get back a styled illustration. None do real-time interactive 3D. The prior product (2D image-to-ASCII-typography) had the same shape of problem: it's a "generate a 2D image" tool in a space where a competitor already does that specific thing better. Pivoting to a real-time, in-browser, exportable 3D generator sidesteps both problems at once — it's a category no competitor found in research occupies, and it's the more technically ambitious, Awwwards-legible direction.

## 1. What this site is

**IZA BLANK** — a single-project showcase microsite for one thing: an online generator that lets a visitor mold, paint, and export their own 3D designer-toy figure. This is not a multi-project portfolio. There is no `/work` case-study archive. The entire site exists to introduce and lead into the generator.

**Core metaphor (governs every design decision below):** every figure starts as a **blank** — raw, uncolored, unshaped material — and the site's own visual language mirrors that. Neutral "raw material" surfaces dominate; a single saturated accent color represents "paint," appearing only where something becomes interactive, chosen, or finished. The brand name is literally the industry term for an undecorated collectible figure, and the site's color system enacts that word rather than just naming it.

## 2. Visual identity

**Color system:**
- Surface neutrals ("raw material"): bone `#ECE6DC`, putty `#C9C0B4`, warm gray `#8A8478` — light mode base.
- Dark-mode neutrals ("unfired clay"): `#2A2724`, `#3D3833`, `#57514A`.
- One accent, "first paint drop": coral-red `#FF4D3D`. Used only for: CTAs, the nav active-indicator, serial-number stamps, and the one moment in the narrative (Section 3) where color is literally introduced. The site never introduces a second brand accent — variety comes from what the *generator* lets end users paint their own figure with, not from the site's own chrome.

**Typography (retained from prior research, reframed — no refetch needed, files already downloaded in `app/fonts/`):**
- Cabinet Grotesk — display type for huge headline moments (hero numerals, section titles). Bold, personality-rich, carries the "sculptural" weight of a physical object.
- Switzer — body copy, UI labels, nav.
- Azeret Mono — reframed from "glyph-grid" duty to **certificate-of-authenticity / spec-sheet** duty: edition numbers, material callouts, dimensions, the generator's parameter readouts. Real collectible figures ship with printed spec cards in mono/technical type; this gives the mono font a concrete narrative job instead of being decorative.

**Material language:** matte, soft-shadowed, rounded — never glossy/plastic-render clichés. Shadows are soft and warm-toned (not pure black) to keep the "handmade material" feeling rather than "3D render" feeling, even where actual WebGL is used.

## 3. Site IA (simplified)

```
/                 Home — full narrative arc, ends in a CTA into the generator
/studio           The generator itself (3D configurator, replaces old /create)
```

No `/work/[slug]`. No portfolio archive. This is a two-route site by design — everything else is anchor-scrolled sections on `/`.

## 4. Homepage narrative arc

Four-beat story mirroring the real blind-box ritual (mystery → shake → open → reveal) fused with a maker's journey (raw material → shape → finish → own it). Each section keeps a single, non-repeating GSAP signature technique, per the existing no-repeat rule.

| # | Section | Story beat | Signature technique |
|---|---|---|---|
| Nav | — | — | SVG goo-filter metaball active-indicator morphing between links (GSAP-tweened blob position/radius) + once-only corner "seal peel" reveal on first load |
| S1 | Hero — "THE BLANK" | Introduces the raw, undecided form | Idle SVG goo-blob breathing (noise-driven scale/radius pulsing) — alive but undecided, cheap (no WebGL needed for this one) |
| S2 | "How it molds" | Explains the procedural shape system | Morph-path cycle through the 4 silhouette archetypes (chibi/slender/chunky/blob) auto-advancing on scroll via ScrollTrigger + SVG path morphing |
| S3 | "Then it's painted" | The one moment color enters | Draggable paint-drop swatch dragged onto the blob; flood-fill reveal via animated `clip-path` (or shader uniform lerp if the hero of this section is already a WebGL canvas) |
| S4 | "Every one is one of one" | Rarity / one-of-one pitch | ScrambleText resolving into a ticking edition-number stamp ("No. 000427") in Azeret Mono, callback to the spec-sheet typography role |
| S5 | "Unbox it" (CTA) | Hand-off into the generator | Literal unboxing GSAP timeline — perspective-transformed box flaps opening — button copy "OPEN YOUR BOX," not "Get Started" |
| Footer | — | — | Plain fade (existing rule: footer stays restrained), background subtly toned like blind-box interior cardboard |

## 5. Component-level art direction

- **Navbar:** covered above (Section 4, Nav row).
- **Cursor:** default system arrow retained (accessibility-safe); a small secondary soft-blob dot trails the pointer and deforms toward it near interactive elements only — not a full custom-cursor replacement.
- **Primary CTA buttons:** pointer-tilt (lightweight perspective transform following cursor position within the button, real/common technique — not a fabricated one), fill-sweep on hover using the single paint-red accent, introduced narratively at S3 so its first appearance on a button doesn't feel arbitrary.
- **Loader / page-intro:** before the hero reveals, a small blank shape drops in and settles with a squash-stretch landing (elastic ease) — physical weight cue, GSAP timeline, plays once per session.
- **Generator (`/studio`) control panel:** custom-styled range sliders styled as "paint-mixing dials" (real CSS `input[type=range]` custom styling, not a fabricated component) for body-proportion/material params; color pickers as swatch chips, not native `<input type=color>`; all four silhouette archetypes from Section 2's mockup become selectable options here, not a locked brand shape.
- **Export flow:** confirmed technically real — `GLTFExporter` (`three/addons/exporters/GLTFExporter.js`) parses the live R3F scene to `.glb` client-side, downloaded as a Blob; no server round-trip needed.

## 6. Copy voice

Tactile, material-first language — verbs about making/shaping/finishing, not generic SaaS verbs ("get started," "sign up," "explore"). Every section's headline names a physical step in making a collectible, not a software action.

Examples: "EVERY FIGURE STARTS AS A BLANK" (S1), "CHOOSE A MOLD" (S2), "PICK UP THE PAINT" (S3), "NO TWO ALIKE" (S4), "OPEN YOUR BOX" (S5 CTA).

## 7. Tech stack (confirmed via research this session, not assumed)

- `@react-three/fiber@rc` (v9 RC) — required for React 19 / Next.js 15 App Router compatibility; verified against a working reference (`verekia/three-gpu-ecosystem-tests`).
- `three-bvh-csg` (+ `@react-three/csg` for the R3F wrapper) — boolean union/subtract for combining primitives into the toy silhouette (Approach C, hybrid procedural).
- Marching-cubes / metaball blending (three.js official example, Codrops GLSL raymarching tutorial) for soft-joint blending between unioned primitives.
- `GLTFExporter` for client-side `.glb` export.
- GSAP (existing install) continues to own all UI-chrome-level motion (nav, buttons, loader, scroll narrative) — GSAP and R3F/Three.js coexist; GSAP never touches the WebGL scene graph directly, R3F/Three.js owns the 3D canvas.

## 8. Asset production plan

Gap check prompted directly by the user: Awwwards' own published judging weights are Design 40% (explicitly includes "images"), Usability 30%, Creativity 20%, Content 10% — imagery is the single largest scored line item, and 2026 award-winning sites lean on full-bleed hero renders with scroll-triggered parallax reveals, not stock photos in a centered box. Section 4-7 above were motion-complete but asset-light. This section closes that gap.

**Principle: every visual asset is a genuine render from the real generator engine, or a hand-authored vector — never a stock photo, never an AI-generated image.** Same "real output, not placeholder" discipline the prior engine work followed.

**Asset inventory:**

| Asset | Section | Source |
|---|---|---|
| "The Blank" hero render | S1 | Offline render of the base (unpainted) procedural mesh, full-bleed, clipped by viewport edge |
| 4 archetype renders (chibi/slender/chunky/blob) | S2 | Offline renders of each base-mesh variant from Approach C's geometry system |
| Before/after painted render pair | S3 | Offline renders of the same mesh, neutral vs. one accent material applied |
| Blind-box package | S5 | Hand-authored SVG (bezier panel/flap paths) — no 3D engine dependency, buildable independently of the generator |
| OG/social preview + favicon | global | Cropped/downscaled derivative of the S1 hero render |
| Background grain/material texture | global | Procedural — `feTurbulence` SVG filter or canvas-noise-generated tileable PNG, not a stock texture |

**Production method:** hero/section renders depend on the procedural geometry system (Approach C: `three-bvh-csg` unions + metaball blending) existing first, even in prototype form. Once it exists, stills are captured **offline** by driving the real Three.js scene in a headless context (Puppeteer or Node canvas) and saving `renderer.domElement` to PNG/WebP at high resolution — a scripted, repeatable step, not a one-off manual export. This is a real build-order dependency: asset capture cannot start before the base geometry prototype exists, and the eventual implementation plan must schedule "geometry prototype + shape-language tuning" before "hero asset capture."

**Placement/composition rules** (grounded in the research above, not just asserted):
- Full-bleed: hero and section renders are intentionally clipped by the viewport/section edge, never contained in a centered rounded card.
- Asymmetric ratio: renders occupy roughly 55-65% of the section's width/height, offset to one side, with the remainder left as deliberate neutral "raw material" negative space — never a rigid centered 50/50 split, which is what makes a site read as templated.
- Depth layering: the render and any secondary decorative elements (paint-drop particles, grain overlay) scroll at different rates via GSAP ScrollTrigger scrub, creating real parallax depth rather than a flat static image.

## 9. Non-goals / explicit exclusions

- No `/work` portfolio archive of unrelated past projects — this is a single-project site.
- No literal recreation of any specific trademarked character (e.g., Labubu) — genre/aesthetic reference only, procedurally generated, never a copy of a specific copyrighted design.
- No full custom-cursor replacement (accessibility risk) — only the secondary trailing blob dot.
- No second brand accent color — chrome stays to one paint-red; palette variety is a generator feature for the end user's own figure, not site branding.

## 10. Open risks

1. Shape-language tuning (making procedural CSG/metaball output read as "charming toy" rather than "abstract blob") is a real design risk flagged in the original Approach C research — needs a prototype/tuning pass before the S2 morph-cycle demo can use real output instead of the placeholder SVG mockups built during this brainstorm.
2. `three-bvh-csg` requires two-manifold (watertight) input geometry — primitive generation must guarantee this or unions will fail; to be verified during implementation.
3. WebGL hero (S1/S3) vs. lighter SVG/CSS treatment is an implementation-time performance call, not decided here — S1 is specified as SVG-only by design (cheap, no WebGL needed for the very first paint), S3 may use either an SVG clip-path or a WebGL shader lerp depending on whether that section already has a live canvas mounted.

## 11. Acceptance criteria

- [ ] Every homepage section has exactly one GSAP signature technique, none repeated across sections (rule carried forward unchanged).
- [ ] Site chrome uses exactly one accent color; no second brand accent introduced anywhere outside the generator's own user-facing palette controls.
- [ ] All four silhouette archetypes exist as selectable generator options, not a hardcoded brand shape.
- [ ] `.glb` export works client-side with no server round-trip.
- [ ] No literal reproduction of any specific trademarked toy character.
- [ ] Reduced-motion and `autoAlpha`/`opacity` accessibility rules from the retained GSAP methodology are honored in every new component.
- [ ] Every section's primary visual is a real engine render or hand-authored vector — zero stock photography, zero AI-generated imagery, anywhere on the site.
- [ ] Hero and section renders are full-bleed and asymmetrically placed (55-65% asset / remainder negative space), not centered in a symmetric box.
