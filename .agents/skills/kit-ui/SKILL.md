---
name: kit-ui
description: Anti-slop UI, UX (Nielsen's 10 Usability Heuristics), visual design, responsive desktop and mobile layout. Use for any page, flow, component, dashboard or styling work.
---

## Before code
State: audience, the page's one job, 4-6 color tokens, 1-2 typefaces, layout idea (desktop and mobile), one signature element. If it would fit any random product, redo it. An existing design system or `docs/design.md` wins.
For novel interactions with no codebase precedent, sketch 2-3 competing layouts/flows and pick the one that puts user experience first.

## Avoid unless the brief asks
- Purple-blue gradients, glassmorphism, glow blobs
- Hero + three identical icon cards; every block a rounded card with the same shadow
- All-caps eyebrow labels, one highlighted word in headlines, emoji as icons
- Fake stats, testimonials or logos
- Motion slop: parallax without a reason, letter-by-letter headline reveals, autoplaying loops that ignore `prefers-reduced-motion`

## Motion (by project type)
- Landing / portfolio: scroll storytelling with GSAP/ScrollTrigger by default (pin, scrub, stagger sections). Justify the library per project; no animation framework for a static page.
- Tool / dashboard: micro-interactions only (hover, focus, state transitions, 150-250ms).
- Content / docs: near none; readability wins.

## Quality gates (test, don't assume)
- Animate `transform` and `opacity` only; layout properties cause jank.
- 60fps on a mid-range phone; check with DevTools performance trace, not by eye.
- `prefers-reduced-motion` must be tested and must disable or simplify motion.
- Never trap or hijack scrolling; content stays reachable with keyboard and wheel.

## Layout
- Mobile first at 375px, then 768px and 1440px. Desktop must use the width, not a stretched phone column.
- Spacing scale in multiples of 4. Body text 16px or more, line length under 75 characters.
- Touch targets 44px or more. No horizontal page scroll. Tables scroll in their own container or become lists.
- Use `100dvh` and safe-area insets on mobile.

## Every data view has
Loading, empty, error and success states.

## Accessibility
Semantic HTML, visible focus, labels on inputs, contrast 4.5:1, respect reduced motion.

## UX (Nielsen's 10 Usability Heuristics)
Apply all 10 when designing flows, screens and interactions:
1. Visibility of system status: show clear feedback for loading, saving, progress and active states.
2. Match system & real world: use familiar user language and natural order, never internal jargon.
3. User control & freedom: provide clear cancel, back, close and undo for mistakes.
4. Consistency & standards: reuse the same components, labels, icons and platform conventions.
5. Error prevention: validate early, use safe defaults, and require confirmation for destructive actions.
6. Recognition over recall: keep key context, labels, options and current choices visible.
7. Flexibility & efficiency: support shortcuts, smart defaults and fast paths for repeat users.
8. Aesthetic & minimalist design: remove clutter; every element must serve the screen's main job.
9. Error recovery: explain what went wrong in plain language and give a direct way to fix it.
10. Help & documentation: place brief hints, inline examples or empty-state guidance right where needed.

## Verify visually
Take screenshots at 375px and 1440px of the running artifact and inspect them; "looks right" without a screenshot is not verification. If no browser is available, say so under `Belum diverifikasi`.

When upgrading an existing UI or auditing accessibility/UX, escalate to global `redesign-existing-projects` or `web-design-guidelines`.
