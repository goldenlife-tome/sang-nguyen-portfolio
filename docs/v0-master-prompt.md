# Master prompt — use after content review and repository connection

You are implementing Sang Nguyen's completely new personal portfolio from the existing content-first GitHub repository. This is a new frontend; do not recreate the old Bolt UI. Build with Next.js App Router, TypeScript and Tailwind CSS; prefer native CSS, lightweight motion and local assets. No paid services, authentication, database, external API or generated images. Do not modify editorial documents unless asked.

READ FIRST:
- README.md, content/brand.md, content/homepage.md, content/about.md, content/expertise.md, content/experience.md, content/contact.md and content/architecture.md.
- content/projects/index.md and the individual case Markdown files.
- content/asset-manifest.json and content/project-visuals.json (image paths, sizes and alt/disclosure).
- docs/content-map.md, docs/design-system.md, docs/design-tokens.json, docs/animation-strategy.md and docs/publication-review.md.
If any document or asset is inaccessible, report it explicitly; do not invent replacement content or pretend to have read it.

DESIGN:
Use the Connected Intelligence direction. A high-end editorial portfolio with porcelain background, deep midnight typography, cobalt accents and the provided original glass hero and project artwork. Strong composition, intentional white space, asymmetric featured-work gallery and a selective dark section for an accessible connected expertise map. Real portrait only if supplied; no fake headshot. The generated hero is a landscape with clear left-side space; ensure mobile text and image adapt gracefully. Avoid generic template panels everywhere, excessive gradients and badges.

FUNCTIONALITY:
Build a responsive header and the home route first. Include hero, impact, expertise, featured work, approach, experience and contact. Use source copy and confirmed positioning. Link to existing approved routes and scaffold reusable templates for About, Expertise, Projects, case study slug routes, Experience, Architecture and Contact using repository content. Reuse local components and data, not duplicate case text. Each navigation action must function; if a detail is not yet approved, show a truthful neutral placeholder in private preview, not an invented result. For projects use the manifest, no inferred client logos/screenshots, no fake testimonial, no fictitious contact links or claims. Do not automatically publish unapproved case studies or expose internal review notes. Keep preview private and noindex; noindex is not access control.

TECHNICAL:
Use semantic HTML, keyboard-accessible navigation and controls, contrast, responsive layouts, reduced-motion support, no mandatory custom cursor, no scroll-jacking, correct image sizing and lazy loading below fold. Prefer a lightweight accessible connected capability map (HTML/CSS) over WebGL. Ensure all local image URLs and case routes are valid. Use safe Markdown parsing/build-time content; do not render arbitrary raw HTML. Avoid new dependencies if not required. Keep TypeScript checks and production build passing.

DELIVER:
Implement a polished, cohesive foundation and primary homepage with reusable secondary-page components. Prioritize correctness before decorative features. Report actual files changed, any missing assets/approvals, and build/validation results. Do not deploy or spend on services. Save changes to the working branch.

## Credit-aware follow-ups
Only send one targeted follow-up if the existing output needs it. Do not regenerate the whole project:
1. "Refine only the homepage composition using docs/design-system.md and local images. Preserve all content, working functionality and existing layout decisions outside the hero."
2. "Complete and validate secondary pages and all approved case study routes using content/project-visuals.json and the Markdown files. Do not redesign the homepage."
3. "Implement the accessible connected capability map and reduced-motion behavior specified in docs/animation-strategy.md. Preserve the rest."
4. "Run type check/build and fix only broken links, mobile layout, image paths and accessibility issues. Report unresolved items."

Do not pay for extra credits or deploy before owner approval. Platform credit costs and import behavior depend on the actual account; check the current UI before starting.
