# Elsewhere V1 — Architecture

```text
apps/web (browser) ────────┐
                           ├─ @elsewhere/sdk ── HTTP /api/*
apps/mobile (future) ──────┘          │
                                     ├─ @elsewhere/contracts (types + Zod)
                                     └─ Next.js route handlers
                                         ├─ cookie auth (web)
                                         ├─ bearer auth (mobile)
                                         └─ demo fallback
                                                │
                                                ▼
Supabase
  ├─ Auth
  ├─ Postgres + RLS
  │   ├─ profiles
  │   ├─ cities
  │   ├─ trips
  │   ├─ memories
  │   ├─ city_stories
  │   ├─ city_tags / memory_tags
  │   ├─ friendships
  │   └─ saves
  └─ Storage
      ├─ memories/{user_id}/...
      └─ city-sounds/{user_id}/...
```

## Workspace boundaries

- `apps/web` owns rendering, browser interaction, route handlers, and framework-specific authentication glue.
- `packages/contracts` is the source of truth for domain types and mutation validation. It has no Next.js dependency.
- `packages/sdk` is a transport-neutral fetch client. It accepts an API origin and synchronous or asynchronous access-token provider.
- `supabase` stays at repository root because its migrations and policies serve every client.

Mobile clients call the shared API rather than writing directly to tables for product mutations. This keeps ownership checks, upload limits, ordering, and validation consistent across platforms.

## UI architecture

`TravelWall` owns transient presentation state: selected city, Been/Want mode, share feedback, and dialog state. It receives a serializable `World` from the server. City cards and the expanded city use matching Motion layout IDs, producing a spatially continuous Genie-style transition.

The first four cities form the authored hero composition. Cities five onward enter a horizontally scrolling rail in database `sort_order`, so a new city expands the wall without disturbing its recognizable opening layout.

## Data ownership

- Profiles own cities and trips.
- Cities own display metadata and reference memories through trips/city IDs.
- Memories retain captured time, place metadata, source, and visibility.
- Stories belong to a city and may optionally reference one memory.
- Sound files remain private in Storage and are served through expiring signed URLs.
- City and memory tags reference real profile IDs; username lookup happens server-side.
- Friendships are canonicalized by a database constraint to prevent duplicates.

## Theme assignment

New profiles receive one of five theme keys in the database trigger. The value is persistent rather than randomized per page view, so a user's World remains recognizable.

## Deployment

- Web application: Vercel-compatible Next.js deployment
- Database/Auth/Storage: Supabase hosted project
- Migrations: `supabase/migrations`
- Environment contract: root `.env.example`, copied to `apps/web/.env.local`
