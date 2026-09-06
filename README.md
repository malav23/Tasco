# Elsewhere

A visual memory network organized by place. Elsewhere turns travel photographs into a tactile wall of city collages.

## Monorepo

```text
apps/web              Next.js web app and HTTP route handlers
apps/landing          Scroll-led marketing site on port 3001
packages/contracts    Shared domain types and Zod request contracts
packages/sdk          Typed API client for web, React Native, or Expo
supabase               Database migrations, storage policies, and seed data
docs                   Product and engineering documentation
```

The mobile app can be added later as `apps/mobile` and consume `@elsewhere/contracts` plus `@elsewhere/sdk`. The SDK sends Supabase access tokens as bearer credentials, while the same API also continues to support browser cookie sessions.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). With no environment variables, the app automatically runs as a complete read-only demo.

Run the separate marketing site with:

```bash
npm run dev:landing
```

Open [http://localhost:3001](http://localhost:3001). Set `NEXT_PUBLIC_APP_URL` for the landing app when the product is hosted somewhere other than `http://localhost:3000`.

## Connect Supabase

1. Install the Supabase CLI and Docker.
2. Start the local stack:

```bash
supabase start
```

3. Copy `.env.example` to `apps/web/.env.local` and paste the local project URL, anon key, and service-role key printed by the CLI.
4. Restart `npm run dev`.

The migrations create profiles, cities, trips, memories, stories, people tags, friendships, saves, row-level security policies, triggers, indexes, and private `memories` and `city-sounds` Storage buckets.

For hosted Supabase, link the project and run `supabase db push`. Configure Google OAuth in Supabase Auth and add your deployed `/auth/callback` URL to the allowed redirects.

## Quality checks

```bash
npm run typecheck
npm run lint
npm run build
```

The build script uses webpack because some restricted local environments do not permit Turbopack's CSS worker to bind its internal port.

## Product documentation

- [Product requirements](docs/PRD.md)
- [Technical requirements](docs/TRD.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Sprint](docs/SPRINT.md)

## Key routes

- `/` — current World or full demo
- `/u/malav` — public demo profile
- `/onboarding` — first-World creation
- `/login` — Supabase OAuth or demo entry
- `/api/*` — profile, username, city, memory, story, people-tag, image-upload, and sound-upload backend

## Using the API from mobile

```ts
import { createElsewhereClient } from "@elsewhere/sdk";

const elsewhere = createElsewhereClient({
  baseUrl: "https://your-elsewhere-app.com",
  getAccessToken: () => supabase.auth.getSession().then(({ data }) => data.session?.access_token),
});

await elsewhere.createCity({ name: "Kyoto", country: "Japan", countryCode: "JP" });
```
