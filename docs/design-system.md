# Portfolio design system — proposed implementation specification

## Concept: Connected Intelligence
Sang Nguyen — Technology & Business Transformation Professional. Editorial sophistication with a signature digital-factory metaphor: glass work cells, a cobalt solution-architecture control tower, silver details, light and shadow. Personal credibility first, technology storytelling second.

## Visual hierarchy
- Deep midnight canvas with layered blue-black surfaces and luminous, high-contrast typography.
- Electric cyan leads interactive states; mint signals connected workflows; sapphire and violet distinguish software and cloud systems; amber is reserved for analytics.
- Use restrained blue atmospheric glows, fine cool borders and translucent panels to create depth without turning the whole interface into a neon effect.
- Display typography: Manrope (or locally available equivalent); text: Inter (or system fallback). Use free, self-hosted or system font assets. No paid font.
- Large responsive type, deliberate line breaks, short scan-friendly paragraphs and ample breathing room.
- Clean desktop grid with asymmetric editorial composition; a single-column mobile reading order. Use labels when they explain the connected architecture, not as decoration.
- Use docs/design-tokens.json for the implemented palette; typography and layout values remain proposals. Accessible contrast and legibility override decorative decisions.

## Page-level composition
1. Home: slim header; strong identity and headline; the generated hero art occupies the full right-side visual region or full bleed behind a protected text column. Do not obscure text with the sculpture. Use a separate real portrait if supplied; if the layout feels crowded, put the portrait in the next human introduction rather than pushing its face behind glass. All portrait paths are optional.
2. Achievements: 3 key outcomes at a glance, additional confirmed metrics in a restrained editorial layout. Different achievements, not one combined claim. No animated numbers implying unsupported metrics.
3. Expertise: two complementary core foundations with six surrounding capabilities. Build active node selection and inline detail panels using HTML/CSS and accessible controls; no six redundant stock images. Mobile: list/accordion.
4. Selected work: six featured case-study cards in an asymmetric image-led grid. Use content/project-visuals.json for project identity and descriptions; give each project a distinct procedural factory cover that reflects its workflow. Provide working links.
5. Process: Understand, Architect, Build, Optimize. Use a concise connected process strip; vertical on mobile.
6. Career: readable timeline with actual supplied dates and review placeholders handled internally.
7. Contact: clear real contact actions after confirmation; if missing, a local brief-copy tool with truthful status. No fake submit.

## Secondary pages
- About: real portrait and personal story; enough rhythm to feel editorial rather than a resume.
- Expertise: accessible capability map, details and relevant project links.
- Projects: browse/filter only when useful; keep all approved projects accessible.
- Individual case studies: image-led introduction, problem, approach, contribution, outcome and architecture. Conceptual covers and diagrams must be labeled; actual screenshots only after review.
- Architecture Lab: annotated conceptual diagrams and optional synthetic demonstrations; clear distinction from production systems.
- Experience: chronology with accurate role/date information; no inferred employment status.
- Contact: clear, safe contact options; no backend required.

## Assets
Use content/asset-manifest.json for browser URLs, dimensions, alt and disclosure. Use content/project-visuals.json to map projects and architecture diagrams to slugs. Supplied raster assets are local WebP; procedural 3D covers are conceptual artwork, never product screenshots. No remote stock images or fabricated proof.

Procedural project covers use dedicated architecture compositions: invoice intake and validation, Dataverse and workflow stages, API gateways and endpoints, deployment pipelines, analytics models and dashboards, backend request stacks, agent networks, maintenance workflows, safety reporting, maritime operations and workplace systems. Shared glass materials and camera behavior do not replace project-specific topology.

## Performance and accessibility
Use semantic landmarks, visible focus, clear contrast, a skip link, keyboard-operable interactions, smooth but nonessential motion, support reduced motion, responsive widths and readable content at 320px. Image reserve dimensions; hero priority only if LCP element; lazy-load non-critical images. Keep procedural WebGL to the hero and project covers; lazy-load scenes near the viewport, limit rendering work and honor reduced motion. Do not add video assets or paid dependencies.
