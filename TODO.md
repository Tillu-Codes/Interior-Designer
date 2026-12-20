# Sienna Atelier — TODO

Direction (confirmed Blueprint): **Brutalist Concrete Gallery** — raw concrete greys (#D9D6CF / #2B2B2B), oversized Space Grotesk type, sharp architectural grids, one signal accent (Signal Sienna orange). Premium, fully responsive, 3D interactive, mobile-first. Power-ups: Inquiry storage (database) + Owner alerts (notification).

## Foundations
- [ ] Design system: concrete palette + signal accent tokens, Space Grotesk + Space Mono, zero-radius hairline grid, concrete grain overlay, focus-visible states, reduced-motion support, viewport meta that allows zoom.
- [ ] Interactive shell: sticky navigation with a mobile menu overlay, smooth scrolling (Lenis, disabled for reduced motion), scroll progress indicator, desktop custom cursor (fine pointers only), intro loader, large-wordmark footer, skip link, route manifest at /manus-routes.json.

## 3D experiences
- [ ] Scroll-driven 3D hero: a pinned, procedurally built cutaway living room where the camera glides through chapters (light, texture, proportion, stillness) as the visitor scrolls, with pointer parallax, a day/dusk lighting toggle and a static image fallback when WebGL is unavailable.
- [ ] Live 3D room configurator: visitors drag to rotate the room and change wall colour, floor material, sofa fabric and lighting mood (morning, golden hour, evening); objects in the room are clickable; a summary of the chosen palette can be sent into the consultation form. Touch-friendly: vertical swipes still scroll the page on mobile.

## Content sections
- [ ] Filterable portfolio of featured projects (residential, hospitality, workspace) with 3D-tilt cards and a lightbox showing project details, with keyboard, swipe and arrow navigation.
- [ ] Studio philosophy section with an asymmetric editorial layout, pull quote, parallax imagery and animated key figures.
- [ ] Services section covering residential design, hospitality, space planning and bespoke furniture and styling, with hover or tap reveals.
- [ ] Design process timeline that shows each step from discovery to handover and animates as the visitor scrolls.
- [ ] Testimonials carousel with swipe, drag, autoplay and dot navigation.

## Working lead capture
- [ ] Consultation request form with project type, budget, timeline and message fields, inline validation, a loading state and a clear success or error confirmation.
- [ ] Inquiry storage: every request is saved in the managed database (inquiries table) via a tRPC mutation with server-side validation, honeypot and basic rate limiting.
- [ ] Owner alerts: the studio owner is notified as soon as a new request arrives; a notification failure never fails the submission.

## Quality
- [ ] Verified at 360px, 390px, 768px, 1024px, 1440px: no horizontal overflow, readable type, tap targets >= 44px, 3D scenes fit the viewport.
- [ ] `pnpm check` and `pnpm build` pass; checkpoint saved.
