# AGENTS.md — NestMate

> AI Agent Build Instructions — Read this fully before writing a single line of code.

---

## Project Overview

**App Name:** NestMate
**Tagline:** *"Your home, away from home"*
**Purpose:** A geo-aware rental discovery platform for college students and IT bachelor professionals who have relocated to a new city and need to find PGs (Paying Guest accommodations), bachelor flats, or hostels quickly — with AI-powered natural language search.

**Target Users:**
- College students (18-24) relocated to tier-1/tier-2 Indian cities
- IT professionals (22-32) working in tech hubs (Bangalore, Pune, Hyderabad, Chennai, Noida, Gurgaon)
- People who cannot find accommodations through word of mouth alone
- Tier 2 and Tier 3 bachelors girls/boys looking for a rented space

**Core Problems Solved:**
1. No central verified source for bachelor-friendly PG/rental listings
2. Search is keyword-based, not intent-based
3. No geo-aware "near my office/college" filtering
4. Listings have no quality standardization

---

## Architecture Overview

```
+-----------------------------------------------------+
|              VERCEL (Free Hobby Tier)                |
|         Next.js 14 App Router Frontend               |
|   SSR for listing pages, SSG for city pages          |
+---------------------------+-------------------------+
                            | Supabase JS Client / API Routes
               +------------v-------------------+
               |      SUPABASE (Free Tier)       |
               |                                |
               |  PostgreSQL                    |
               |  + PostGIS  (geo queries)      |
               |  + Pgvector (AI embeddings)    |
               |  + Full Text Search            |
               |                                |
               |  Supabase Auth                 |
               |  (Google OAuth + Magic Link)   |
               |                                |
               |  Supabase Storage + CDN        |
               |  (property images, docs)       |
               |                                |
               |  Edge Functions (Deno)         |
               |  (AI search, geo detect)       |
               +------------+-------------------+
                            |
               +------------v-------------------+
               |        AI LAYER                |
               |  Claude API (Anthropic)        |
               |  Groq API (fast intent parse)  |
               |  OpenAI (embeddings only)      |
               |  Pgvector (semantic search)    |
               +------------+-------------------+
                            |
               +------------v-------------------+
               |       MAPS (Free)              |
               |  Leaflet.js + OpenStreetMap    |
               |  Nominatim (geocoding)         |
               +--------------------------------+
```

**Current implementation note:** Frontend (Phases 2-3) is built against typed mock data. Backend API, database, and Supabase integration (Phases 5-7) are deferred to later phases.

---

## Tech Stack (As Implemented)

### Frontend
| Package | Version | Notes |
|---|---|---|
| `next` | `^14.2.23` | App Router (no pages router) |
| `typescript` | `^5.5.4` | |
| `tailwindcss` | `^3.4.17` | Utility-first CSS |
| `@tanstack/react-query` | `^5.62.8` | Data fetching + caching |
| `leaflet` + `@types/leaflet` | `^1.9.4` / `^1.9.21` | Free maps (dynamic import, no SSR) |
| `zod` (via `@nestmate/validators`) | `^3.23.8` | Schema validation |
| `framer-motion` | `^11.15.0` | Animations |
| `lucide-react` | `^0.468.0` | Icons |
| `clsx` + `tailwind-merge` | `^2.1.1` / `^2.6.0` | Utility merging |

### Backend / API
| Package | Version | Notes |
|---|---|---|
| `@supabase/supabase-js` | `2.x` | Planned for Phase 5 |
| `@supabase/ssr` | latest | Planned for Phase 5 |
| `prisma` / `@prisma/client` | `^5.22.0` | Schema defined; client generated |
| `zod` (via `@nestmate/validators`) | `^3.23.8` | Shared validators |
| `pg` | `^8.14.1` | PostgreSQL driver for raw queries |

### AI Layer
| Package | Version | Notes |
|---|---|---|
| `@anthropic-ai/sdk` | `^0.35.0` | Claude — streaming chat, summarizer |
| `groq-sdk` | `^0.12.0` | Groq — fast intent parsing |
| `openai` | `^4.67.0` | Embeddings only (`text-embedding-3-small`) |

## App-level deps not installed yet (planned)
- `@supabase/supabase-js` / `@supabase/ssr`
- `shadcn/ui` components
- `react-hook-form`
- `resend`
- Storybook (`packages/ui` has Storybook configured but no stories yet)

### Infra & Tooling
| Tool | Notes |
|---|---|
| Turborepo `^2.3.3` | Monorepo orchestration |
| ESLint `^10.4.0` | Flat config (`eslint.config.mjs`) |
| TypeScript | Base config at root (`tsconfig.base.json`) |
| npm `10.9.2` | Package manager |
| Prisma `^5.22.0` | Relational schema + migrations |
| GitHub Actions | CI + deploy workflows in `.github/workflows/` |
| Supabase Edge Functions | 3 functions in `supabase/functions/` |

---

## Monorepo Structure (Current State)

```
nestmate/
+-- apps/
|   +-- docs/                              # Docusaurus placeholder (not yet configured)
|   |
|   +-- web/                               # Main Next.js 14 application
|       +-- app/
|       |   +-- globals.css                # Tailwind + global styles
|       |   +-- layout.tsx                 # Root layout (Navbar, Footer, Providers, Chat)
|       |   +-- page.tsx                   # Landing page (hero, AI search, cities, featured)
|       |   +-- api/
|       |   |   +-- ai/
|       |   |       +-- search/route.ts    # POST - AI search (Groq intent + Claude explain)
|       |   |       +-- chat/route.ts      # POST - Chat streaming SSE (Edge runtime)
|       |   +-- city/[slug]/page.tsx       # SSG city landing (ISR revalidate: 3600)
|       |   +-- dashboard/page.tsx         # Placeholder (Phase 4)
|       |   +-- listings/
|       |   |   +-- page.tsx               # Browse listings (mock data)
|       |   |   +-- [id]/
|       |   |       +-- page.tsx           # Listing detail
|       |   |       +-- error.tsx          # Error boundary
|       |   |       +-- loading.tsx        # Skeleton loader
|       |   +-- login/page.tsx             # Placeholder (Phase 4)
|       |   +-- search/page.tsx            # AI search results page
|       |
|       +-- components/
|       |   +-- ai/
|       |   |   +-- AIIntentChips.tsx      # Parsed search intent chips
|       |   |   +-- AISearchBar.tsx        # Natural language search input
|       |   |   +-- AISearchResults.tsx    # Search results display
|       |   |   +-- NestMateChat.tsx       # AI chatbot widget (streaming)
|       |   |   +-- SearchResultsWrapper.tsx # Wraps chips + results + map
|       |   +-- layout/
|       |   |   +-- Footer.tsx             # Site footer with city links
|       |   |   +-- Navbar.tsx             # Desktop nav + mobile bottom nav
|       |   +-- listings/
|       |   |   +-- ListingCard.tsx        # Listing card (image, type, rent, amenities)
|       |   |   +-- ListingDetail.tsx      # Full detail view (gallery, map, similar)
|       |   |   +-- ListingGrid.tsx        # Grid with empty state
|       |   +-- location/
|       |   |   +-- CitySelector.tsx       # City grid selector cards
|       |   +-- map/
|       |   |   +-- GeoMarker.tsx          # Type re-export from MapMarker
|       |   |   +-- MapView.tsx            # Leaflet map wrapper (dynamic import)
|       |   +-- providers/
|       |       +-- Providers.tsx          # React Query provider
|       |
|       +-- hooks/
|       |   +-- index.ts                   # Barrel export
|       |   +-- useAISearch.ts             # AI search with React Query mutation
|       |   +-- useChatStream.ts           # Chat SSE streaming logic
|       |   +-- useGeoLocation.ts          # Browser Geo + Nominatim + IP fallback
|       |
|       +-- lib/
|           +-- mockData.ts                # 6 sample listings + 8 cities + testimonials
|           +-- types.ts                   # TypeScript types (City, Listing, Testimonial)
|           +-- utils.ts                   # cn(), formatRent()
|
+-- packages/
|   +-- ai/                                # Shared AI logic
|   |   +-- src/
|   |       +-- claude.ts                  # Claude API wrapper (stream + complete)
|   |       +-- groq.ts                    # Groq intent parsing
|   |       +-- embeddings.ts              # OpenAI embedding generation
|   |       +-- index.ts                   # Barrel export
|   |       +-- search.ts                  # AI search orchestrator
|   |       +-- prompts/
|   |           +-- chat.prompt.ts         # Chat system prompt
|   |           +-- intent.prompt.ts       # Intent parsing prompt
|   |           +-- summarize.prompt.ts    # Listing summarizer prompt
|   |
|   +-- db/                                # Database layer
|   |   +-- prisma/
|   |   |   +-- schema.prisma             # All models (Profile, City, Listing, etc.)
|   |   +-- src/
|   |       +-- index.ts                   # Prisma client export
|   |       +-- queries/
|   |           +-- index.ts              # Raw SQL: FTS, Pgvector, PostGIS radius
|   |
|   +-- ui/                                # Shared component library
|   |   +-- src/
|   |       +-- index.ts                   # Empty shell (no components yet)
|   |       +-- components/               # Empty - Storybook configured but unused
|   |
|   +-- validators/                        # Shared Zod schemas
|       +-- src/
|           +-- index.ts                   # All schemas + types exported
|
+-- supabase/
|   +-- migrations/                        # SQL migration files
|   |   +-- 001_initial_schema.sql
|   |   +-- 002_postgis_setup.sql
|   |   +-- 003_pgvector_setup.sql
|   |   +-- 004_rls_policies.sql
|   +-- functions/                         # Edge Functions
|   |   +-- ai-search/index.ts
|   |   +-- embed-listing/index.ts
|   |   +-- geo-listings/index.ts
|   +-- seed.sql
|
+-- .github/workflows/
|   +-- ci.yml
|   +-- deploy.yml
|
+-- skills/                                # OpenCode skills
+-- opencode.jsonc                         # OpenCode config
+-- turbo.json
+-- package.json                           # Root workspace (npm workspaces)
+-- tsconfig.base.json                     # Shared TS config
+-- .env.example
+-- eslint.config.mjs                      # Flat ESLint config
```

---

## Database Schema

Full schema is defined in `packages/db/prisma/schema.prisma` and `supabase/migrations/*.sql`.

### Key Models (Prisma)

- **Profile** (`profiles`) - Extended user profile linked to Supabase Auth
- **City** (`cities`) - Master cities table with lat/lng
- **Listing** (`listings`) - Core entity with all listing fields, relations to Profile and City
- **SavedListing** (`saved_listings`) - User favorites
- **ContactRequest** (`contact_requests`) - Tenant-to-landlord inquiries
- **Review** (`reviews`) - Ratings and comments

### PostGIS / Pgvector extensions

SQL setup scripts in `supabase/migrations/`:
- `002_postgis_setup.sql` - Enable PostGIS, create `GEOGRAPHY(POINT)` column
- `003_pgvector_setup.sql` - Enable vector extension, add embedding column + ivfflat index
- `004_rls_policies.sql` - Row Level Security policies

### Raw SQL queries in `packages/db/src/queries/index.ts`
- `searchListingsFts()` - Full-text search via Postgres tsvector
- `searchByEmbedding()` - Pgvector cosine similarity
- `searchByRadius()` - PostGIS ST_DWithin radius

---

## AI Features Implementation

### 1. Natural Language Search

**Flow (implemented):**
```
User: "girls PG near Koramangala under 8000 with food"
          |
Groq (fast) parses intent -> structured JSON
          |
Filter mock listings by intent (API route)
          |
Claude re-ranks + generates explanation
          |
Stream results to UI
```

**Endpoint:** `POST /api/ai/search` (in `apps/web/app/api/ai/search/route.ts`)
- Zod validation with `searchSchema`
- Calls `parseIntent()` (Groq) -> filters data -> calls `complete()` (Claude) -> returns JSON
- Currently filters mock data; will switch to Supabase/Pgvector queries in Phase 6

### 2. AI Chat Widget (Streaming)

**Endpoint:** `POST /api/ai/chat` (in `apps/web/app/api/ai/chat/route.ts`)
- Edge runtime (`export const runtime = "edge"`)
- Zod validation with `chatRequestSchema`
- SSE streaming via Claude `chatStream()`
- Frontend: `useChatStream` hook reads SSE, assembles messages

**Component:** `NestMateChat.tsx`
- Floating chat button (bottom-right)
- Suggestion chips, streaming text display, typing indicator
- Turn counter (max 10 turns)
- Auto-scroll, error handling, clear/stop controls
- Geo context passed from `useGeoLocation`

### 3. Geo Detection

**Hook:** `useGeoLocation()`
- Priority: localStorage cache (24h TTL) -> Browser Geolocation API + Nominatim reverse geocode -> IP fallback (ip-api.com) -> Default: Bangalore
- Returns: `{ detectedCity, isLoading, error, refreshGeo }`
- Used by: `NestMateChat`, `AISearchBar`

### 4. Intent Parsing (Groq)

**Prompt:** `INTENT_PROMPT` in `packages/ai/src/prompts/intent.prompt.ts`
- Model: `llama-3.1-8b-instant`
- Returns structured JSON with listingType, genderPreference, city, locality, rent range, amenities, roomType, furnishing, nearLandmark

### 5. Listing Summarizer (Claude)

**Prompt:** `SUMMARIZE_PROMPT` in `packages/ai/src/prompts/summarize.prompt.ts`
- Generates 2-3 sentence AI summary for each listing
- Currently pre-computed in mock data; will be automated in Phase 6

---

## UI/UX Implementation

### Design System

| Token | Value | Usage |
|---|---|---|
| `primary` | `#FF6B35` | Warm orange - CTAs, icons, accents |
| `secondary` | `#1A1A2E` | Deep navy - headings, body text |
| `accent` | `#16213E` | Dark accent - hover states |
| `success` | `#4CAF50` | Green - verified badges |
| `surface` | `#F7F7F4` | Warm off-white - card backgrounds |
| `line` | `#E7E2DC` | Warm gray - borders, dividers |
| Font display | `Sora` | Headings |
| Font body | `DM Sans` | Body text |
| Border radius | `20px` (cards), `12px` (buttons) | |
| Shadow | `shadow-soft` | Multi-layer: `0 18px 45px rgba(26,26,46,0.10), 0 6px 18px rgba(26,26,46,0.06)` |

### Key Pages

| Page | Status | Notes |
|---|---|---|
| `/` Landing | Done | Hero, AI search bar, city grid, how-it-works, featured listings, testimonials |
| `/listings` Browse | Done | Grid view with empty state; filters/sidebar/map toggle queued |
| `/listings/[id]` Detail | Done | Gallery, AI summary, details, amenities, description, map, price card, similar listings, loading/error states |
| `/city/[slug]` City | Done | SSG with ISR (revalidate: 3600), filters by city name |
| `/search` AI Search | Done | AISearchBar + SearchResultsWrapper (chips + map + results) |
| `/dashboard` | Placeholder | Queued for Phase 4 |
| `/login` | Placeholder | Queued for Phase 4 |

### Component States
All interactive components implement:
- **Loading state** - Skeleton loaders (animated pulse)
- **Error state** - Error boundary + inline error messages
- **Empty state** - "No listings found" with suggestion to refine search
- **Mobile-first** - 375px tested; bottom navigation bar on mobile

---

## Commands

```bash
# Development
npm run dev              # Turbo: run all dev tasks
npm run build            # Turbo: build all packages
npm run lint             # Turbo: lint all packages
npm run typecheck        # Turbo: type-check all packages
npm run clean            # Remove node_modules + .turbo caches

# Per-package (cd into package first)
npm run db:generate      # Prisma generate
npm run db:push          # Prisma db push
npm run db:studio        # Prisma Studio GUI
npm run db:migrate       # Prisma migrate dev

# App-specific
cd apps/web && npm run dev     # Next.js dev server
cd apps/web && npm run lint    # Lint web app (max-warnings: 0)
cd apps/web && npm run typecheck   # tsc --noEmit
```

---

## Build Order & Progress

### Phase 1 - Foundation (Done)
- [x] Initialize Turborepo monorepo
- [x] Setup packages/validators (Zod schemas)
- [x] Setup packages/db (Prisma schema)
- [x] Setup packages/ui (shell only)
- [x] Setup apps/web with Next.js 14, Tailwind, fonts
- [x] Configure ESLint flat config, TypeScript, Turbo
- [x] Create typed mock data contracts
- [x] Write Supabase migrations + seed + Edge Functions

### Phase 2 - Frontend Core (Done)
- [x] Build layout (Navbar with mobile bottom nav, Footer)
- [x] Build landing page (hero, AI search, city selector, how-it-works, featured, testimonials)
- [x] Build listings browse page with ListingGrid + ListingCard
- [x] Build listing detail page (gallery, AI summary, details, map, price card, similar listings)
- [x] Build listing detail loading state + error boundary
- [x] Build city page (SSG/ISR, generateStaticParams)
- [x] Build MapView (Leaflet dynamic import)
- [x] Setup Providers (React Query)

### Phase 3 - Frontend AI + Geo UX (Done)
- [x] Build AISearchBar (natural language input with Zod validation)
- [x] Build AISearchResults + AIIntentChips components
- [x] Build SearchResultsWrapper (chips + map toggle + results)
- [x] Build AI search API route (Groq intent + Claude explanation)
- [x] Build NestMateChat widget (streaming, suggestions, turn limit)
- [x] Build chat API route (SSE streaming, edge runtime)
- [x] Build useAISearch hook (React Query mutation)
- [x] Build useChatStream hook (SSE reader)
- [x] Build useGeoLocation hook (browser Geo + Nominatim + IP fallback)
- [x] Build packages/ai (Claude, Groq, embeddings, search, prompts)

### Phase 4 - Auth & Dashboard UI (Placeholder pages exist)
- [ ] Build login/register pages (placeholder only)
- [ ] Build onboarding flow
- [ ] Build user dashboard (placeholder only)
- [ ] Build landlord listing creation form

### Phase 5 - Backend/API Contracts
- [ ] Add Supabase browser + server clients
- [ ] Setup tRPC router skeleton
- [ ] Build listings CRUD API
- [ ] Build auth flow + profile integration

### Phase 6 - AI Layer Integration
- [ ] Connect AI search to Supabase/Pgvector queries
- [ ] Connect chat to real listing data
- [ ] Build embedding generation on listing create

### Phase 7 - Database Finalization
- [ ] Run Supabase migrations
- [ ] Seed database
- [ ] Verify RLS policies

### Phase 8 - Polish
- [ ] Performance audit
- [ ] Setup CI/CD
- [ ] Add more loading/error states as needed

---

## Known Issues & Tech Debt

1. **`packages/ai/src/claude.ts`** - Has an erroneous `export { anthropic }` at the bottom; `anthropic` is not defined. The named export should be removed since all public APIs are already exported via `complete`, `chatStream`, and `ClaudeModel`.

2. **`packages/ui`** - Empty shell. Storybook is configured (`@storybook/react-vite`) but no components exist. Intended for shared UI primitives.

3. **`apps/web` dependencies not yet installed** - `react-hook-form`, `shadcn/ui`, `@supabase/supabase-js`, `@supabase/ssr`, `resend` are all documented but not yet in `package.json`.

4. **Mock data dependency** - All pages consume typed mock data (`lib/mockData.ts`). Switching to Supabase-backed data (Phase 5-6) will require replacing imports page by page.

5. **ESLint `max-warnings: 0`** - The `dev` script may fail on lint warnings. Run `npm run lint` with `--max-warnings 1000` during active development.

---

## Security Rules

### NEVER do these:
- Expose Supabase service key to frontend
- Skip RLS on any table
- Store passwords (use Supabase Auth only)
- Call AI APIs directly from frontend (always through API routes or Edge Functions)
- Log user PII in console
- Store sensitive data in localStorage (use Supabase Auth session only)

### Always do these:
- Validate all inputs with Zod on both client and server
- Sanitize user-generated content before display
- Rate limit AI endpoints (max 10 requests/min per user)
- Verify file types before Supabase Storage upload
- Check `auth.uid()` in all Supabase queries from Edge Functions
- Add CORS headers to all API routes

---

## Canonical Documentation Rules

Before implementing ANY feature, verify against official documentation.

### Official Sources of Truth

**Frontend:**
- Next.js App Router: https://nextjs.org/docs/app
- React Query v5: https://tanstack.com/query/latest
- Shadcn UI: https://ui.shadcn.com

**Backend:**
- Supabase JS v2: https://supabase.com/docs/reference/javascript/introduction
- Supabase SSR: https://supabase.com/docs/guides/auth/server-side/nextjs
- Supabase Edge Functions: https://supabase.com/docs/guides/functions

**Database:**
- Prisma: https://www.prisma.io/docs
- PostgreSQL: https://www.postgresql.org/docs/
- PostGIS: https://postgis.net/documentation/
- Pgvector: https://github.com/pgvector/pgvector

**Database Access Rules:**
- Prisma = relational CRUD only
- Supabase client = auth + realtime + storage
- Raw SQL / Supabase RPC = PostGIS + Pgvector queries

**AI:**
- Anthropic SDK: https://docs.anthropic.com
- Groq SDK: https://console.groq.com/docs
- OpenAI SDK: https://platform.openai.com/docs

### Critical Rule
If implementation knowledge conflicts with AGENTS.md:
1. AGENTS.md architecture wins
2. Official docs win over model memory
3. NEVER use deprecated APIs
4. NEVER assume syntax from older versions

---

## Forbidden Patterns

| Dont | Do Instead |
|---|---|
| Use pages/ router | Use app/ router (Next.js 14) |
| Fetch in useEffect for primary data | Use React Query / tRPC |
| Store JWT in localStorage | Let Supabase Auth handle sessions |
| Call OpenAI for embeddings in real-time | Pre-compute on listing create/update |
| Load Leaflet in SSR | Dynamic import with `ssr: false` |
| Use `any` TypeScript type | Use `unknown` and narrow |
| Write raw SQL in components | Use Prisma ORM / Supabase client |
| Commit `.env` files | Use `.env.example` with dummy values |
| Use `console.log` in production | Use proper error handling |
| Skip loading states | Always add skeleton loaders |
| Use Google Maps | Use Leaflet + OpenStreetMap (free) |
| Build separate backend server | Use Supabase Edge Functions + Next.js API routes |
| Skip RLS policies | Always enable RLS on every table |
| Paginate listings | Use infinite scroll (mobile UX) |
| Use class components | Use functional components + hooks only |
| Hard-code city names | Pull from cities DB table |

---

## Environment Variables

```bash
# Supabase (required - Phase 5)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# AI (required for AI features)
ANTHROPIC_API_KEY=your_claude_api_key
GROQ_API_KEY=your_groq_api_key
OPENAI_API_KEY=your_openai_api_key

# Email (required - Phase 6)
RESEND_API_KEY=your_resend_api_key

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=NestMate

# Database (required for Prisma)
DATABASE_URL=your_postgres_connection_string

# Feature Flags
NEXT_PUBLIC_ENABLE_AI_CHAT=true
NEXT_PUBLIC_ENABLE_MAP=true
NEXT_PUBLIC_DEFAULT_CITY=bangalore
```

---

## Definition of Done

A feature is complete when:
- [ ] TypeScript compiles with zero errors
- [ ] ESLint passes (configured thresholds)
- [ ] Works on mobile (375px) and desktop (1440px)
- [ ] Loading state implemented
- [ ] Error state implemented
- [ ] Empty state implemented (where applicable)
- [ ] Zod validation on all inputs
- [ ] RLS policy covers the data accessed (backend)
- [ ] No console.log left in production code
- [ ] No hardcoded values (use env vars or constants)

---

*Last updated: 2026-05-25 — Phase 3 (Frontend AI + Geo UX) fully implemented. Moving to Phase 4 (Auth & Dashboard).*