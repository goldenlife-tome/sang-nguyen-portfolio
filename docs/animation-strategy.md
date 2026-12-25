# Motion strategy — Connected Intelligence

## Principles
Motion must explain an idea, guide attention or provide feedback. Never delay the headline, navigation, contact actions or reading. No music, audio, mandatory intro, fake loading screen, scroll-jacking, or excessive particle effects.

## Signature sequence
- Hero art appears immediately. Use a gentle opacity/transform entrance for the separate text and visual layers (once, 300–600ms), with at most slight mouse parallax on pointer-capable larger screens. Do not animate a static image as if its separate parts were editable.
- On approach to Expertise, reveal a connected architecture made of semantic HTML controls and CSS connectors. Power Platform and C#/.NET are foundations; Azure, AI, APIs, Data, ALM/Governance and Microsoft 365 connect to a central architecture core.
- Activate one capability at a time using click, tap or keyboard. Reveal its relevant skills and project links. Progressively disclose content; everything remains available in a no-motion mode.
- Project cards: subtle image scale within clipped bounds and link affordance on hover/focus; no fake metrics or cursor-follow gimmicks.
- Section entrances: restrained fades and 12–20px translation, once; no hiding if JS fails.
- Contact: fast status and focus feedback for the local copy action.

## Implementation
Use CSS transitions and IntersectionObserver or a lightweight Motion implementation only where necessary. Animate opacity and transform, not layout dimensions. Honor prefers-reduced-motion; content is visible before hydration, keyboard focus stays visible, no pointer-only behavior. Mobile uses a static list or accordion rather than cramped diagram drag.

## Optional technical lab
Use the existing descriptions in content/architecture.md and case Markdown to build seven synthetic demonstrations only after core pages pass QA. Each demo must show its conceptual-only label, predictable state, reset, and no network calls or fabricated benchmark. No live agents, deployments, API credentials or real documents.
