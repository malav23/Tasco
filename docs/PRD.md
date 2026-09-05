# Elsewhere V1 — Product Requirements

## Product definition

**Elsewhere is a visual memory network organized by place.** It turns a person's travel history into a tactile, shareable wall of city collages.

### Product hierarchy

1. **World** — the user's travel identity and complete profile.
2. **Wall** — the primary visual representation of that World.
3. **City collage** — a place-based group of memories.
4. **Moment** — a photograph, caption, place, date, or person inside a city.
5. **Story** — a short piece of writing attached to a city or moment.

The map is a secondary exploration mode. The Wall is the product's emotional and visual center.

## V1 objective

Prove that a generated travel wall is personal and beautiful enough to share, and that recipients want to create their own.

The V1 loop is:

**Import → Generate Wall → Open City → Personalize → Share → Friend Opens → Friend Creates**

## Target users

- People with at least three visually documented trips
- Study-abroad students and alumni
- Frequent urban travelers
- Digital nomads and airline crew
- Travel-oriented photographers and creators
- Couples and friend groups with shared trips

## Core jobs

- Help me see my travel history as a meaningful identity.
- Organize my scattered travel photographs without demanding manual work.
- Give me an artifact I am proud to share.
- Let me revisit a city as a collection of moments.
- Show me what I share with friends.

## Primary experience

### Onboarding

1. Open a shared Wall or the product landing page.
2. Sign in with Google or Apple.
3. Import photographs or add cities manually.
4. Confirm detected city groups.
5. Watch the Wall reveal.
6. Open the first city collage.
7. Share the Wall or city.

### The Wall

- Full-width tactile soft-board canvas.
- One large portrait-oriented hero memory.
- City collages built from overlapping photographs, labels, tape, stamps, and pins.
- Five deterministic wall themes assigned at account creation: strawberry, butter, sky, mint, and lavender.
- Minimal translucent controls.
- An optional original ambient soundscape, started explicitly by the visitor and faded out whenever a city opens.
- No feed-first layout and no dashboard chrome.

### City view

- A city collage opens through a shared-element, Genie-inspired transition.
- Hero photograph, editorial memory grid, trip dates, and optional notes.
- Closing the view visually returns it to its place on the Wall.
- Cities can carry an optional user-selected soundscape. Sound never autoplays; the visitor starts and stops it explicitly.
- Every city has its own persistent five-color theme, editable from the city header and applied to its memory journal.

### Memory authoring

The city view contains one **Add to this city** composer with four modes:

- **Photo** — upload an image, then add caption, place, date, and tagged people.
- **Story** — add a short title and story about the city or a particular day.
- **Sound** — upload an owned or licensed audio clip and give it a label.
- **People** — tag an existing Elsewhere user in the whole city or a specific photograph.

V1 supports direct uploads and manual context. Automatic camera-roll clustering remains a native/photo-library follow-on.

### Usernames

- Every user chooses a unique public username during onboarding.
- Usernames contain 3–30 lowercase letters, numbers, or underscores.
- Availability is checked before the Wall is created.
- The public URL is `/u/<username>`.

### Sharing

- Public Wall URL.
- Shareable city URL.
- Native Web Share when available, clipboard fallback otherwise.
- Recipient sees the artifact before being asked to sign in.

### Travel signature

The Wall summarizes travel identity through an editorial **Travel Signature** rather than a dashboard statistic. V1 uses “The City Collector” with explanatory copy: the number of cities and countries, followed by a human interpretation of how the user remembers places.

## V1 functional requirements

### Required

- Responsive Wall and city experiences
- Demo mode without external credentials
- Supabase email/OAuth-ready authentication
- Profile and theme persistence
- City creation, editing, ordering, and visibility
- Memory creation and storage metadata
- City stories, optional soundscapes, and people tags
- Required unique username selection
- Public/private profile controls
- Share URLs
- Manual onboarding flow
- Friend and overlap-ready schema
- Accessible keyboard and reduced-motion behavior
- Loading, empty, and error states

### Deferred

- Monetization and paywalls
- Booking, itineraries, reviews, ratings, and AI travel agents
- Public creator marketplace
- Comments and direct messages
- Background photo-library ingestion on native devices
- Production computer-vision clustering

## Privacy

- City-level visibility by default.
- Exact coordinates are private unless explicitly published.
- Tagged users can see where they were tagged; tag removal is supported by the owner or tagged person.
- Uploaded sound must be owned by the user or licensed for sharing.
- No live location.
- Home location is never inferred or displayed.
- Current trips can be delayed.
- Row-level security protects all mutations.

## Success measures

### Activation

A user is activated when they create a Wall with at least three cities, open a city, and share a Wall or city.

### Primary metric

**Worlds viewed by another person per weekly active user.**

### Supporting metrics

- Wall completion rate
- Median cities per completed Wall
- City-collage open rate
- Share rate in the first session
- Shared link to onboarding conversion
- D7 and D30 revisitation

## Acceptance criteria

- The reviewable demo works without Supabase configuration.
- A city collage opens and closes fluidly on desktop and mobile.
- The five themes remain readable and preserve the same layout language.
- All core data entities have Supabase tables and RLS policies.
- The production build, typecheck, and lint complete successfully.
