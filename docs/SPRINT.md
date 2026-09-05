# Elsewhere V1 — Delivery Sprint

## Sprint goal

Ship a reviewable, end-to-end V1 that proves the travel-wall interaction and is structurally ready for Supabase-backed accounts.

## Workstreams

### Monorepo and expanding wall

- [x] Move the Next.js product to `apps/web`
- [x] Extract domain models and validation into `packages/contracts`
- [x] Add a mobile-ready typed client in `packages/sdk`
- [x] Accept Supabase bearer auth on every authenticated API route
- [x] Preserve root-level shared Supabase migrations
- [x] Append the fifth and later cities to a horizontally scrolling wall rail
- [x] Add rail discovery, snap behavior, and a terminal add-city card

### Product foundation

- [x] Revised PRD and object model
- [x] Technical requirements and architecture
- [x] Monetization excluded from V1

### Experience

- [x] Landing and authentication entry
- [x] Responsive Wall with five themes
- [x] City collage components
- [x] Genie-inspired city transition
- [x] City memory gallery
- [x] Share and deep-link flow
- [x] Onboarding and first-Wall reveal

### Platform

- [x] Supabase clients and session refresh
- [x] Schema, indexes, RLS, triggers, and seed data
- [x] Profile, city, memory, and upload APIs
- [x] Connected-mode authentication callback
- [x] Required username availability and claim flow
- [x] City stories and city/memory people-tag APIs
- [x] Private city soundscape upload and playback

### Memory authoring extension

- [x] Unified Photo / Story / Sound / People composer
- [x] City-level people badges
- [x] Photo-level people tags
- [x] Story cards inside city journals
- [x] Explicit-play sound control with no autoplay
- [x] Persistent per-city themes and in-city picker
- [x] Editorial travel-signature widget
- [x] Subtle journal-style memory upload affordance
- [x] Explicit-play main Wall ambience with city-transition fade

### Quality

- [x] Keyboard and reduced-motion support
- [x] Mobile layout
- [x] Empty and error states
- [x] Lint, typecheck, and production build

## Definition of done

- Complete demo journey can be reviewed locally without credentials.
- Supabase project can be attached by applying migrations and environment variables.
- Core frontend and backend interfaces compile and pass checks.
- Product documentation matches the implemented behavior.
