# Elsewhere V1 — Technical Requirements

## Stack

- Next.js 16 App Router and React Server Components
- TypeScript in strict mode
- Tailwind CSS 4 plus a small global design system
- Motion for shared-layout and reduced-motion-aware transitions
- Supabase Auth, Postgres, Row Level Security, and Storage
- Zod at API boundaries
- Lucide for functional icons

## Repository layout

- `apps/web` — Next.js application and the canonical HTTP API
- `packages/contracts` — shared TypeScript domain models and Zod schemas
- `packages/sdk` — typed, fetch-based client suitable for React Native and Expo
- `supabase` — shared backend schema, RLS, storage, and seed state

Workspace packages must not import from `apps/web`. `contracts` remains framework-independent; `sdk` may depend only on `contracts` and web-platform request primitives available in React Native.

## Runtime modes

### Demo mode

If public Supabase variables are absent, the app renders a complete read-only demo World. This guarantees a zero-setup product review.

### Connected mode

When Supabase variables are present, web requests use cookie-backed sessions and mobile requests use `Authorization: Bearer <Supabase access token>`. Both authenticate against the same route handlers, write through the same ownership rules, and upload to the same private Storage buckets.

## Routes

- `/` — product landing and demo entry
- `/world` — current user's Wall
- `/world?city=<slug>` — deep-linked open city
- `/u/<username>?city=<slug>` — public shareable Wall and city deep link
- `/onboarding` — city selection and first Wall generation
- `/login` — authentication entry
- `/api/profile` — read/update profile
- `/api/cities` — list/create cities
- `/api/cities/[id]` — update/delete a city
- `/api/memories` — create memory metadata
- `/api/upload` — upload an authenticated image
- `/api/sound` — upload or replace a city's private soundscape
- `/api/stories` — create city stories
- `/api/tags` — create or remove city/memory user tags
- `/api/username` — check availability and claim a username
- `/auth/callback` — OAuth code exchange

## Performance requirements

- Server-render the initial World data.
- Use responsive optimized images.
- Keep the Wall interactive bundle isolated in a client component.
- Animate transforms and opacity; avoid layout-thrashing properties.
- Respect `prefers-reduced-motion`.
- Generate the lightweight Wall ambience locally with the Web Audio API; ship no licensed music asset and never autoplay.
- Target LCP under 2.5 seconds on a typical 4G connection after image caching.
- Preserve the composed first four cities and append cities five onward to a native horizontal, snap-assisted rail in `sort_order`.

## Accessibility

- Every city collage is a semantic button with an accessible name.
- Dialog focus is trapped by native dialog semantics and restored on close.
- Escape closes the city view.
- Text and controls meet AA contrast across all five themes.
- Alternative text is required for memories.

## Security

- Validate mutation payloads with Zod.
- Never expose the service-role key to the browser.
- Enforce ownership through RLS and server-side user checks.
- Restrict uploads to image MIME types and a 12 MB V1 limit.
- Restrict soundscapes to audio MIME types and a 20 MB V1 limit.
- Never autoplay city audio.
- Persist `city_theme` independently from the profile's Wall theme.
- Public reads only return data explicitly marked public.
