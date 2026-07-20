# TYPEFIELD

## Product and Experience Blueprint

Status: Working concept for brainstorming and section-by-section production  
Working name: `TYPEFIELD`  
Product type: Portfolio, visual story, and browser-based typographic image generator

> Naming note: TYPEFIELD is a working name, not yet checked for domain or trademark availability.

## 1. Design Read

Reading this as: a creative-tool landing page and portfolio for design-conscious users, with a minimalist editorial and kinetic-type language, leaning toward a custom React interface, Canvas rendering, GSAP scrolltelling, and restrained Motion micro-interactions.

Design dials:

- `DESIGN_VARIANCE: 8/10`
- `MOTION_INTENSITY: 8/10`
- `VISUAL_DENSITY: 3/10`

The experience should feel like a digital art object that also happens to be a useful tool. It must not feel like a SaaS dashboard with a marketing page attached.

## 2. Product Thesis

TYPEFIELD turns any photograph into living typography.

The core visual idea is based on distance:

- From far away, the visitor reads an image.
- At a medium distance, the visitor notices texture and tonal bands.
- Up close, the image resolves into words, characters, and spacing.

This is the product, the portfolio language, and the motion concept in one system. The scroll experience should repeatedly move between image perception and text perception.

This is not OCR. It does not extract written words from a photo. It samples the photo's luminance, contrast, edges, and optional depth bands, then reconstructs the composition using text.

### Working one-line promise

`Turn any photograph into living typography.`

### Hero copy direction

Headline:

`Every image has a language.`

Support copy:

`Rewrite a photograph with your own words, then export it as a high-resolution artwork.`

Primary CTA:

`Create yours`

Secondary CTA:

`See the process`

These are working lines. The final visible page must use one label per CTA intent throughout the site.

## 3. What the Reference Image Tells Us

The supplied reference is best described as a typographic halftone or text mosaic.

Important characteristics:

- The human subject is recognized through density, not outlines alone.
- Dark areas use tighter, heavier, or more frequent text.
- Light areas use sparse text, faint text, or empty paper.
- The source words become visual material, not conventional paragraphs.
- The monochrome treatment feels tactile, archival, and print-like.
- The artwork rewards two reading distances.

The generator should preserve these characteristics rather than applying a generic ASCII-art filter.

## 4. Lessons from tasteskill.dev

Reference reviewed: [tasteskill.dev](https://tasteskill.dev/)

What works and should inform this project:

1. The hero behaves like a product statement, not a list of features.
2. Each section changes composition while keeping the same visual world.
3. Large typography is followed by quieter utility sections, creating tempo.
4. Real visual assets carry the story. Copy remains short.
5. The navigation stays physically present without dominating the page.
6. A few scroll-driven spectacles are separated by calm sections.
7. The page feels authored because section layouts are not repeated mechanically.
8. Product explanation, proof, catalog, and conversion each receive a distinct spatial treatment.

What we should not copy:

- Its exact warm palette, font pairing, capsule navigation, or section compositions.
- Its brand language, floating product boards, or card styling.
- Its information architecture, because TYPEFIELD has a real creation workflow.
- Motion that exists only as decoration.

TYPEFIELD should borrow the discipline and pacing, not the surface.

## 5. Brand Direction

### Personality

- Precise
- Experimental
- Tactile
- Quietly technical
- Art-school aware without becoming obscure
- Confident without using exaggerated AI language

### Visual world

The site should feel like a contemporary print studio viewed through a digital lens.

Use:

- Off-white paper surfaces
- Soft charcoal instead of pure black
- One signal color inspired by registration marks and print proofing
- High-resolution typographic artwork
- Subtle paper noise and ink irregularity
- Large empty areas
- Strict alignment interrupted by one deliberate visual displacement per section

Avoid:

- AI-purple gradients
- Glassmorphism as a default surface
- Generic three-card feature rows
- Fake dashboards
- Decorative code windows
- Repeated eyebrow labels
- Constant marquees
- Text over every image
- Excessive corner rounding

### Initial token direction

These values are starting points, not final production tokens.

```css
:root {
  --paper: #f2f1ed;
  --paper-raised: #faf9f6;
  --ink: #161616;
  --ink-soft: #5e5d59;
  --line: #d8d6d0;
  --signal: #c93624;
  --error: #a92d25;
  --success: #23664d;
  --radius-surface: 16px;
  --radius-control: 999px;
}
```

Theme lock for version one: light, paper-like theme. A dark theme can be explored later only if the artwork remains equally legible.

### Typography

- Display headlines: `Cabinet Grotesk` (Fontshare, Indian Type Foundry, 8 styles) — confident, architectural grotesk with real character at large sizes, used with restraint (headlines only)
- Body copy: `Switzer` (Fontshare original) — neutral companion grotesk, quiet enough not to compete with Cabinet Grotesk
- Generator controls, labels, and rendered fallback: `Azeret Mono` (Fontshare, open source, 18 styles) — distinctive angled terminals read as a technical instrument, not a generic system mono
- `Geist Sans` / `Geist Mono` are explicitly rejected: they are the default `create-next-app` font pair and read as templated to anyone who has seen a stock Next.js project. This project competes for Awwwards recognition; the default starter typography is disqualifying on sight.
- No decorative serif in the initial system

Type rules:

- Headline maximum two lines on desktop
- Body line length maximum 65 characters
- Tight display tracking, generous paragraph leading
- Monospace is a material, not a label applied to every technical detail

## 6. Information Architecture

### `/` Landing and portfolio

The homepage introduces the visual idea, proves the engine, shows selected outcomes, and leads to the creator.

### `/create` Generator studio

A focused workspace for upload, text input, tuning, preview, and export.

### `/work/[slug]` Optional case study

Only add this after at least three strong portfolio pieces exist. Each case study can show the source image, chosen text, settings, process, and final output.

### Initial navigation

- Mark or wordmark: returns home
- Work: anchors to the portfolio section
- Process: anchors to the engine explanation
- Create: goes to `/create`

Desktop navigation must remain one line and no taller than 72px.

## 7. Homepage Narrative, Section by Section

The homepage is planned as nine sections plus navigation and footer. Across the nine sections, use at least five different layout families.

### Section 1: Distance Is Detail

Purpose: deliver the product idea before explaining it.

Layout:

- Full-viewport, pinned typographic artwork
- Minimal copy aligned to the lower-left safe area
- The generated artwork occupies the full visual field
- Navigation floats above the visual but never covers the subject's face or focal point

Motion story:

- At entry, the artwork reads as a photograph.
- As the user scrolls, the virtual camera approaches the image.
- Midway, tonal layers separate at different speeds.
- At the end, individual words and characters become readable.
- The headline appears only after the image-to-text illusion is understood.

Recommended ScrollTrigger model:

- Wrapper height: approximately `220dvh`
- Pin visual at `start: "top top"`
- End after roughly `+=120%`
- `scrub: 0.8`
- Animate inner layers, never the pinned element itself
- Desktop pointer drift maximum: 8 to 12px
- No pointer drift on touch devices

The hero can initially use a pre-rendered reference artwork. It should switch to the real renderer only after the engine is proven performant.

Reduced-motion state:

- Static artwork at the medium-distance composition
- Headline and CTA visible immediately
- No parallax, camera zoom, or drifting layers

Acceptance criteria:

- The first viewport contains the complete value proposition and CTA.
- The composition remains legible at 1280x720.
- Scroll remains native and reversible.
- No dropped frames during a normal laptop scroll test.
- The artwork works without explanatory labels.

### Section 2: A Photograph, Rewritten

Purpose: state the creative premise in plain language.

Layout family: editorial vertical stack.

- Short headline
- One paragraph, maximum 25 words
- A large source image and output image sharing the same frame
- The comparison is controlled by a vertical wipe or hold-to-reveal interaction

Working copy:

`Pixels describe light. Type gives it a voice.`

Motion:

- Motion handles hover, press, and comparison-handle feedback.
- No pinned section here. This section is a calm recovery after the hero.

### Section 3: How the Image Becomes Type

Purpose: make the transformation understandable and credible.

Layout family: sticky process stage.

The artwork stays fixed on one side while the transformation passes through four named states:

1. Sample light
2. Find structure
3. Set the words
4. Render the field

Do not display generic step numbers. The verbs are the labels.

Visual states:

- Original photograph
- Luminance and edge map
- Character-density field
- Final typographic artwork

GSAP drives the stage changes because the motion is tied to narrative scroll progress. Text entry reveals can use simple CSS or Motion in separate leaf components.

### Section 4: Words Change the Image

Purpose: show that text is an artistic input, not just a texture.

Layout family: interactive typographic specimen.

The same portrait is rendered three ways using distinct text sources:

- A single repeated word
- A short personal sentence
- A varied character ramp

The visitor can switch the text source and immediately see the image character change.

This is not a three-card feature row. Use one large canvas with a typographic selector placed beneath it.

### Section 5: Control the Material

Purpose: introduce generator controls without showing a dashboard.

Layout family: full-width live specimen with a slim control rail.

Show only the most expressive controls:

- Density
- Contrast
- Glyph size
- Line spacing
- Invert
- Text source

As the visitor drags one control, the artwork responds in place. All other controls remain visually quiet.

Motion is for direct feedback only. Knobs use spring settling, active controls depress by 1px, and values update without React state on every pointer frame.

### Section 6: Selected Fields

Purpose: function as the portfolio.

Layout family: horizontal gallery controlled by vertical scroll on desktop, native scroll-snap on mobile.

Each project includes:

- Final artwork
- Short project title
- Source type, such as portrait, architecture, landscape, or object
- Optional one-line note about the text source

Rules:

- Use four to six excellent works, not twelve average samples.
- Preserve varied image ratios.
- No decorative photo-credit captions.
- No labels over the artwork.
- Only one horizontally driven section on the homepage.

### Section 7: The Generator

Purpose: transition from inspiration to action.

Layout family: contained live demo.

This section contains a simplified generator:

- Drop one image
- Enter a short phrase
- Receive a medium-resolution preview
- Continue to `/create` for full controls and export

The inline demo should not expose every setting. Its job is to create the first moment of ownership.

States required:

- Empty: one clear upload target
- Loading: preview-shaped skeleton plus useful progress message
- Success: generated preview and `Open studio` action
- Error: inline cause and recovery action

### Section 8: Local by Default

Purpose: communicate privacy and performance if the architecture remains client-side.

Layout family: sparse statement with one real technical visual.

Working message:

`Your image stays in your browser.`

Only make this claim if no upload or analytics path transmits the image. The implementation and privacy copy must agree.

The supporting visual can show a compact pipeline from file to browser worker to export. It must be a real representation of the architecture, not a fake terminal.

### Section 9: Make Your Own Field

Purpose: final conversion.

Layout family: oversized closing canvas.

- One strong sample output
- Short closing headline
- One primary CTA: `Create yours`
- No second CTA with the same intent

The footer follows within the same paper theme and contains only necessary links.

## 8. Generator Studio Specification

The studio should feel like a print table, not an admin panel.

### Desktop composition

- Left: source and settings, approximately 320px to 380px
- Center: large output stage
- Top-right: export action
- Bottom of stage: zoom and before-after controls

### Mobile composition

- Output stage first
- Settings in a bottom sheet or stacked disclosure groups
- Sticky export action after a valid render exists
- No hover-dependent controls

### Core workflow

1. Choose or drop an image.
2. Crop and set the focal point.
3. Choose text mode.
4. Tune the material.
5. Preview at responsive resolution.
6. Export at selected resolution.

### Version-one inputs

- JPG
- PNG
- WebP
- Maximum file size target: 20MB
- Safe handling for images with EXIF rotation
- Clear unsupported-file error

### Version-one text modes

- Repeated phrase
- Custom paragraph
- Character ramp
- Filename-derived default phrase only with explicit user visibility

Do not generate private or invented descriptive text from the image in version one. AI captioning can be a later, opt-in feature.

### Version-one controls

- Columns or density
- Brightness
- Contrast
- Gamma
- Glyph scale
- Letter spacing
- Line height
- Threshold softness
- Edge emphasis
- Foreground color
- Background color
- Invert mapping
- Crop and focal position

### Version-one export

- PNG
- WebP
- Presets for square, portrait, landscape, and source ratio
- 1x, 2x, and 4x render scale within memory limits
- Settings embedded in a downloadable JSON sidecar only if the user chooses it

Later, not MVP:

- SVG export
- Animated MP4 or WebM
- Depth-map generation
- Multi-color ink separations
- Saved accounts
- Community gallery
- Batch processing

## 9. Rendering Engine

### Recommended MVP approach

Use Canvas 2D first. Do not build the first version with thousands of DOM text nodes.

Pipeline:

1. Decode the image with `createImageBitmap` where supported.
2. Fit it into an analysis canvas using the selected crop.
3. Read pixel data using `getImageData`.
4. Convert RGB values into perceptual luminance.
5. Sample the image into a configurable grid.
6. Optionally compute local contrast and a lightweight edge score.
7. Select glyphs based on calibrated visual darkness, not string order alone.
8. Draw glyphs into the output canvas with consistent baseline control.
9. Export from a separate high-resolution render pass.

Primary references:

- [Canvas `getImageData`](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/getImageData)
- [OffscreenCanvas rendering context](https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvasRenderingContext2D)

### Glyph calibration

Different characters cover different amounts of ink. The engine should pre-render each allowed glyph into a small calibration canvas, measure its alpha coverage, then sort glyphs from lightest to darkest.

This produces better images than assuming a fixed string like ` .:-=+*#%@` is equally spaced by visual weight.

### Edge preservation

Pure luminance sampling can lose eyes, hairlines, building edges, and other semantic details.

For version one:

- Calculate a small Sobel-like or local-gradient edge score.
- Bias edge cells toward a darker glyph or higher contrast.
- Keep the effect adjustable because too much edge emphasis creates an outlined, artificial look.

### Worker strategy

- Run analysis and preview generation in a Web Worker.
- Use `OffscreenCanvas` where available.
- Provide a main-thread fallback with chunked work and cancelation.
- Cancel the previous render when a newer settings change supersedes it.
- Debounce expensive high-resolution renders, but keep low-resolution previews responsive.

### Rendering model for the hero

The hero does not need to recompute the full image on every scroll frame.

Recommended structure:

- Precompute glyph positions and tonal depth bands once.
- Render three or four canvas layers grouped by luminance or estimated depth.
- GSAP changes camera scale, layer translation, opacity, and glyph spacing through a small render-state object.
- The canvas redraws only when that state changes.
- A static poster image is used while JavaScript loads and for reduced motion.

## 10. Motion Architecture

GSAP and Motion have different jobs.

### GSAP with ScrollTrigger

Use for macro storytelling:

- Pinned hero camera approach
- Image-to-text transformation stage
- Portfolio horizontal pan
- Any sequence whose progress must follow the scrollbar exactly

Implementation rules:

- Register `ScrollTrigger` explicitly.
- Use `start: "top top"` for pinned sequences.
- Animate children inside pinned wrappers.
- Use `gsap.context()` and revert it during cleanup.
- Create triggers in page order.
- Recalculate on responsive layout changes.
- Never attach custom `window` scroll listeners.

Official reference: [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/)

### Motion for React

Use for component-level behavior:

- Button and control feedback
- Navigation morphs
- Upload dropzone state
- Sheet and disclosure transitions
- Small in-view reveals
- Shared layout transitions

Use `useScroll` and `useTransform` only in sections that do not already have GSAP controlling the same elements.

Official references:

- [Motion `useScroll`](https://motion.dev/docs/react-use-scroll)
- [Motion `useTransform`](https://motion.dev/docs/react-use-transform)
- [Motion `useReducedMotion`](https://motion.dev/docs/react-use-reduced-motion)

### Reduced motion

- Disable parallax and horizontal scroll hijacking.
- Replace large transforms with opacity changes.
- Keep all content and actions available.
- Use `MotionConfig reducedMotion="user"` at the application boundary.
- Test the reduced-motion version as a designed state, not a broken fallback.

## 11. Technical Foundation

Recommended starting stack:

- Next.js App Router
- React
- TypeScript
- Tailwind CSS v4 for layout utilities and tokens
- Native CSS for canvas framing, typography detail, and complex visual states
- GSAP plus ScrollTrigger
- Motion imported from `motion/react`
- Web Worker for image analysis
- Canvas 2D for MVP rendering

Package versions must be checked at implementation time. No dependencies are currently present in the workspace.

### Suggested project structure

```text
app/
  page.tsx
  create/page.tsx
  work/[slug]/page.tsx
components/
  navigation/
  sections/
  studio/
  motion/
engine/
  analyze-image.ts
  calibrate-glyphs.ts
  render-field.ts
  export-field.ts
  worker.ts
lib/
  tokens.ts
  media.ts
  accessibility.ts
public/
  artworks/
  sources/
  textures/
styles/
  globals.css
```

### Component ownership rule

- Server Components own static page composition and content.
- Client leaf components own GSAP, Motion, pointer input, canvas, and worker messaging.
- GSAP and Motion must not both write transforms to the same element.
- Continuous values stay in motion values, refs, or renderer state, not React state.

## 12. Performance Budgets

Targets:

- LCP under 2.5 seconds on a representative mid-range device
- INP under 200ms
- CLS under 0.1
- Hero scroll target: visually stable 60fps, acceptable floor 45fps on mid-range laptops
- Initial page JavaScript should exclude the full studio engine until needed
- Generator worker and export code should load on `/create` or on first inline-demo interaction

Practical limits:

- Preview canvas DPR capped based on device memory and viewport
- Export canvas size checked before allocation
- One active render job at a time
- Object URLs revoked after use
- Image bitmaps and worker resources disposed when replaced
- Grain uses a fixed, pointer-events-none layer and never a scrolling filter

## 13. Accessibility and Input Safety

- Keyboard access for upload, comparison, controls, gallery, and export
- Visible focus states with sufficient contrast
- All sliders have explicit labels and numeric values
- Do not use placeholder text as a label
- Canvas has an accessible text description of the current artwork
- Export actions explain format and size before download
- Color controls remain usable without color perception alone
- Parallax is removed for reduced-motion users
- Generator errors appear inline and move focus only when necessary
- Uploaded image data must not enter logs, analytics payloads, or error-report attachments

## 14. Content and Asset Plan

The page will need at least six deliberate source-and-output pairs:

1. Hero portrait with strong depth and negative space
2. Architecture image with repeated geometry
3. Landscape with fog or tonal gradients
4. Still life with hard lighting
5. Human gesture or movement
6. High-contrast object silhouette

Each asset pair should include:

- Licensed or owned source image
- Generated typographic output
- Exact text source
- Saved render settings
- Responsive crop notes
- Alt description

Do not build the portfolio around random stock imagery. A coherent art direction is part of the product proof.

## 15. Build Order

The project should be built section by section, but the rendering risk must be tested before visual polish.

### Phase 0: Engine spike

- Load one local image
- Calibrate a glyph set
- Render a monochrome text field on Canvas
- Tune density, contrast, and edge emphasis
- Measure preview and export performance
- Confirm worker and fallback strategy

Exit condition: the output is recognizably closer to the supplied reference than to a generic ASCII filter.

### Phase 1: Foundation

- Initialize framework and dependencies
- Set tokens, fonts, grid, breakpoints, and semantic page shell
- Build navigation and reduced-motion policy
- Add static artwork pipeline and image optimization

### Phase 2: Section 1

- Build the hero with a pre-rendered artwork
- Implement GSAP pinned distance transition
- Add canvas renderer only after static choreography is correct
- Validate 1280x720, 1440x900, mobile, and reduced motion

### Phase 3: Sections 2 and 3

- Build the calm comparison section
- Build the transformation process stage
- Confirm motion pacing across the first three sections

### Phase 4: Sections 4 to 6

- Add text-source specimen
- Add the focused control demonstration
- Add portfolio horizontal gallery and mobile scroll-snap fallback

### Phase 5: Generator studio

- Build upload, crop, settings, preview, cancelation, and export
- Add all empty, loading, success, and error states
- Test large images and low-memory failure paths

### Phase 6: Sections 7 to 9

- Connect inline demo to the studio
- Add accurate privacy statement
- Finish closing CTA and footer

### Phase 7: QA and refinement

- Lighthouse and performance profiling
- Keyboard and screen-reader pass
- Reduced-motion pass
- Mobile Safari and Chrome Android pass
- Copy audit
- Visual comparison across sections
- Remove any motion that cannot justify its narrative role

## 16. Section Review Contract

Before moving from one section to the next, review:

- Does the section have one clear job?
- Does it use a layout family not already overused?
- Is the artwork doing more work than the copy?
- Is every animation tied to hierarchy, feedback, state, or story?
- Does the mobile version have an explicit composition?
- Does reduced motion preserve the idea?
- Does the section add a new beat to the page rhythm?
- Is it still visually part of TYPEFIELD?
- Does it meet its performance budget?

No section is approved from a static desktop screenshot alone.

## 17. Decisions Made for the First Build

These defaults let work begin without blocking on more questions:

- Working name: TYPEFIELD
- Page theme: light paper
- Accent: signal red
- Rendering: monochrome Canvas 2D
- Processing: local-first browser worker
- Main text font: neutral grotesk
- Artwork font: calibrated monospace set
- Hero: pre-rendered first, live renderer second
- Export: PNG and WebP
- Portfolio quantity: four to six projects
- Accounts, community, video export, and AI captions: out of MVP

## 18. Open Decisions for Later

These choices can remain open until the engine spike or content production begins:

- Final product name and domain
- Whether custom uploaded fonts are allowed
- Whether color output belongs in version one or version two
- Whether every artwork must use real words or may use a character ramp
- Whether case-study routes are needed at launch
- Whether the inline homepage demo processes the full image or a reduced preview
- Whether settings can be shared through a URL

## 19. Definition of a Successful First Release

The first release succeeds when a visitor can:

1. Understand the image-to-type idea without reading a long explanation.
2. Experience the distance-based hero smoothly.
3. See enough portfolio work to trust the aesthetic range.
4. Upload an image and get a convincing preview quickly.
5. Control the result without learning a complicated interface.
6. Export a high-resolution artwork.
7. Use the core experience on mobile, keyboard, and reduced-motion settings.

The quality bar is not the number of features. The quality bar is whether the output feels authored, tactile, and worth keeping.
