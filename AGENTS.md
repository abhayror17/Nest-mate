# 🏠 AGENTS.md — NestMate
> AI Agent Build Instructions — Read this fully before writing a single line of code.

---

## 📌 Project Overview

**App Name:** NestMate  
**Tagline:** *"Your home, away from home"*  
**Purpose:** A geo-aware rental discovery platform for college students and IT bachelor professionals who have relocated to a new city and need to find PGs (Paying Guest accommodations), bachelor flats, or hostels quickly — with AI-powered natural language search.

**Target Users:**
- College students (18–24) relocated to tier-1/tier-2 Indian cities
- IT professionals (22–32) working in tech hubs (Bangalore, Pune, Hyderabad, Chennai, Noida, Gurgaon)
- People who cannot find accommodations through word of mouth alone
- Tier 2 and Tier 3 bachelors girls/boys looking for a rented space

**Core Problems Solved:**
1. No central verified source for bachelor-friendly PG/rental listings
2. Search is keyword-based, not intent-based
3. No geo-aware "near my office/college" filtering
4. Listings have no quality standardization

---

## 🏗️ Architecture Overview

```
┌───────────────────────────────────────────────────┐
│              VERCEL (Free Hobby Tier)              │
│         Next.js 14 App Router Frontend             │
│   SSR for listing pages, SSG for city pages        │
└────────────────────┬──────────────────────────────┘
                     │ Supabase JS Client / tRPC
        ┌────────────▼────────────────┐
        │      SUPABASE (Free Tier)    │  ← Single Backend Hub
        │                             │
        │  PostgreSQL                 │
        │  + PostGIS  (geo queries)   │
        │  + Pgvector (AI embeddings) │
        │  + Full Text Search         │
        │                             │
        │  Supabase Auth              │
        │  (Google OAuth + Magic Link)│
        │                             │
        │  Supabase Storage + CDN     │
        │  (property images, docs)    │
        │                             │
        │  Edge Functions (Deno)      │
        │  (AI search, geo detect)    │
        └────────────┬────────────────┘
                     │
        ┌────────────▼────────────────┐
        │        AI LAYER             │
        │  Claude API (Anthropic)     │  ← Primary AI
        │  Groq API (free fast LLM)   │  ← Fast intent parse
        │  Pgvector (embeddings)      │  ← Semantic search
        └────────────┬────────────────┘
                     │
        ┌────────────▼────────────────┐
        │       MAPS (Free)           │
        │  Leaflet.js + OpenStreetMap │
        │  Nominatim (geocoding)      │
        └─────────────────────────────┘
```

---

## 🧰 Tech Stack (Exact Versions)

### Frontend
| Package | Version | Why |
|---|---|---|
| `next` | `14.x` (App Router) | SSR + SSG + ISR, fast page loads |
| `typescript` | `5.x` | Type safety at scale |
| `tailwindcss` | `3.x` | Utility-first CSS |
| `shadcn/ui` | latest | Accessible component library |
| `react-query` / `@tanstack/react-query` | `5.x` | Data fetching + caching |
| `leaflet` + `react-leaflet` | latest | Free maps, no API key |
| `react-hook-form` | `7.x` | Form state management |
| `zod` | `3.x` | Schema validation (shared frontend/backend) |
| `framer-motion` | `11.x` | Animations, micro-interactions |
| `lucide-react` | latest | Icon library |
| `next/image` | built-in | Lazy load + WebP from Supabase CDN |

### Backend / API
| Package | Version | Why |
|---|---|---|
| `@supabase/supabase-js` | `2.x` | Single client for DB + Auth + Storage |
| `@supabase/ssr` | latest | Server-side Supabase in Next.js |
| `prisma` | `5.x` | Type-safe ORM for migrations + schema |
| `trpc` + `@trpc/server` + `@trpc/client` | `11.x` | End-to-end type-safe API |
| `zod` | `3.x` | Shared validators (API + DB) |
| `resend` | latest | Transactional emails (free 3K/month) |

### AI Layer
| Package | Why |
|---|---|
| `@anthropic-ai/sdk` | Claude API — listings summarizer, chatbot, recommendations |
| `groq-sdk` | Fast free LLM for intent parsing from user query |
| `openai` (embeddings only) | `text-embedding-3-small` if Groq unavailable |
| Supabase `pgvector` extension | Vector similarity search, no extra infra |

### Infra & Tooling
| Tool | Why |
|---|---|
| Supabase (free tier) | Postgres + PostGIS + Pgvector + Auth + Storage + Edge Functions |
| Vercel (free hobby) | Frontend deploy, edge network |
| GitHub Actions | CI/CD pipelines (free 2000 min/month) |
| Turborepo | Monorepo task orchestration |
| Docusaurus | Free docs site (deployed to Vercel) |
| Storybook | Component documentation |
| ESLint + Prettier | Code quality |
| Husky + lint-staged | Pre-commit hooks |

---

## 📁 Monorepo Structure

```
nestmate/
├── apps/
│   ├── web/                          # Main Next.js 14 application
│   │   ├── app/
│   │   │   ├── (auth)/
│   │   │   │   ├── login/page.tsx
│   │   │   │   └── register/page.tsx
│   │   │   ├── (main)/
│   │   │   │   ├── page.tsx              # Landing page
│   │   │   │   ├── listings/
│   │   │   │   │   ├── page.tsx          # Listings browse
│   │   │   │   │   └── [id]/page.tsx     # Single listing detail
│   │   │   │   ├── search/page.tsx       # AI search results
│   │   │   │   ├── city/[slug]/page.tsx  # City landing (SSG)
│   │   │   │   └── dashboard/
│   │   │   │       ├── page.tsx          # User dashboard
│   │   │   │       └── my-listings/page.tsx
│   │   │   ├── api/
│   │   │   │   ├── trpc/[trpc]/route.ts
│   │   │   │   ├── ai/search/route.ts    # AI search endpoint
│   │   │   │   ├── ai/chat/route.ts      # Chatbot streaming
│   │   │   │   └── geo/detect/route.ts   # Geo detection
│   │   │   ├── layout.tsx
│   │   │   └── globals.css
│   │   ├── components/
│   │   │   ├── listings/
│   │   │   │   ├── ListingCard.tsx
│   │   │   │   ├── ListingGrid.tsx
│   │   │   │   ├── ListingDetail.tsx
│   │   │   │   └── ListingFilters.tsx
│   │   │   ├── map/
│   │   │   │   ├── MapView.tsx           # Leaflet map wrapper
│   │   │   │   └── GeoMarker.tsx
│   │   │   ├── ai/
│   │   │   │   ├── AISearchBar.tsx       # Natural language search
│   │   │   │   └── NestMateChat.tsx      # AI chatbot widget
│   │   │   ├── ui/                       # Shadcn components
│   │   │   └── layout/
│   │   │       ├── Navbar.tsx
│   │   │       └── Footer.tsx
│   │   ├── lib/
│   │   │   ├── supabase/
│   │   │   │   ├── client.ts             # Browser client
│   │   │   │   └── server.ts             # Server client (SSR)
│   │   │   ├── trpc/
│   │   │   │   ├── client.ts
│   │   │   │   └── server.ts
│   │   │   └── utils.ts
│   │   ├── hooks/
│   │   │   ├── useGeoLocation.ts
│   │   │   ├── useListings.ts
│   │   │   └── useAISearch.ts
│   │   └── types/
│   │       └── index.ts
│   │
│   └── docs/                            # Docusaurus documentation site
│       ├── docs/
│       │   ├── intro.md
│       │   ├── architecture.md
│       │   ├── api-reference.md
│       │   ├── database-schema.md
│       │   ├── ai-features.md
│       │   └── deployment.md
│       └── docusaurus.config.ts
│
├── packages/
│   ├── ai/                              # Shared AI logic
│   │   ├── src/
│   │   │   ├── claude.ts               # Claude API wrapper
│   │   │   ├── groq.ts                 # Groq fast inference
│   │   │   ├── embeddings.ts           # Vector embedding generation
│   │   │   ├── search.ts               # AI search orchestrator
│   │   │   └── prompts/
│   │   │       ├── search.prompt.ts
│   │   │       ├── summarize.prompt.ts
│   │   │       └── chat.prompt.ts
│   │   └── package.json
│   │
│   ├── db/                              # Database layer
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   └── migrations/
│   │   ├── src/
│   │   │   ├── index.ts                # Prisma client export
│   │   │   └── queries/               # Reusable DB queries
│   │   └── package.json
│   │
│   ├── ui/                              # Shared component library
│   │   ├── src/components/
│   │   ├── .storybook/
│   │   └── package.json
│   │
│   └── validators/                      # Shared Zod schemas
│       ├── src/
│       │   ├── listing.schema.ts
│       │   ├── user.schema.ts
│       │   ├── search.schema.ts
│       │   └── geo.schema.ts
│       └── package.json
│
├── supabase/
│   ├── migrations/                      # SQL migration files
│   │   ├── 001_initial_schema.sql
│   │   ├── 002_postgis_setup.sql
│   │   ├── 003_pgvector_setup.sql
│   │   └── 004_rls_policies.sql
│   ├── functions/                       # Supabase Edge Functions
│   │   ├── ai-search/index.ts
│   │   ├── geo-listings/index.ts
│   │   └── embed-listing/index.ts
│   └── seed.sql                         # Dev seed data
│
├── .github/
│   └── workflows/
│       ├── ci.yml                       # Lint + type check + test
│       └── deploy.yml                   # Deploy to Vercel on merge
│
├── turbo.json
├── package.json                         # Root workspace
├── .env.example                         # All env vars documented
├── AGENTS.md                            # This file
└── README.md
```

---

## 🗄️ Database Schema (PostgreSQL + PostGIS + Pgvector)

### Enable Extensions First
```sql
-- Run in Supabase SQL editor before migrations
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS pg_trgm; -- for full text search
```

### Core Tables

```sql
-- Users (Supabase Auth handles auth, this stores profile)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT,
  email TEXT NOT NULL,
  avatar_url TEXT,
  user_type TEXT CHECK (user_type IN ('tenant', 'landlord')) DEFAULT 'tenant',
  preferred_city TEXT,
  occupation TEXT CHECK (occupation IN ('student', 'working_professional')),
  college_or_company TEXT,
  gender TEXT CHECK (gender IN ('male', 'female', 'other')),
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Cities master table
CREATE TABLE cities (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  state TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  listing_count INT DEFAULT 0
);

-- Listings (PG / Flat / Hostel)
CREATE TABLE listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  city_id INT REFERENCES cities(id),

  -- Basic Info
  title TEXT NOT NULL,
  description TEXT,
  ai_summary TEXT,                        -- Claude-generated summary
  listing_type TEXT NOT NULL CHECK (listing_type IN ('pg', 'flat', 'hostel', 'room')),
  gender_preference TEXT CHECK (gender_preference IN ('male', 'female', 'any')) DEFAULT 'any',

  -- Location
  address TEXT NOT NULL,
  locality TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  pincode TEXT,
  geo_location GEOGRAPHY(POINT, 4326),   -- PostGIS geo point

  -- Pricing
  rent_monthly INT NOT NULL,
  security_deposit INT,
  is_negotiable BOOLEAN DEFAULT FALSE,

  -- Details
  total_capacity INT,
  available_rooms INT DEFAULT 1,
  room_type TEXT CHECK (room_type IN ('single', 'double', 'triple', 'dormitory')),
  furnishing TEXT CHECK (furnishing IN ('fully_furnished', 'semi_furnished', 'unfurnished')),
  floor_number INT,
  total_floors INT,

  -- Amenities (stored as array for flexibility)
  amenities TEXT[] DEFAULT '{}',         -- ['wifi', 'ac', 'parking', 'laundry', 'meals', 'gym', 'power_backup']

  -- Media
  images TEXT[] DEFAULT '{}',            -- Supabase Storage URLs
  thumbnail_url TEXT,

  -- AI
  embedding VECTOR(1536),               -- Pgvector embedding for semantic search

  -- Status
  is_active BOOLEAN DEFAULT TRUE,
  is_verified BOOLEAN DEFAULT FALSE,
  is_featured BOOLEAN DEFAULT FALSE,
  views_count INT DEFAULT 0,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Geospatial index (CRITICAL for performance)
CREATE INDEX listings_geo_idx ON listings USING GIST (geo_location);

-- Vector index for AI search
CREATE INDEX listings_embedding_idx ON listings USING ivfflat (embedding vector_cosine_ops)
  WITH (lists = 100);

-- Full text search index
CREATE INDEX listings_fts_idx ON listings USING GIN (
  to_tsvector('english', title || ' ' || COALESCE(description, '') || ' ' || locality || ' ' || city)
);

-- Saved listings (favorites)
CREATE TABLE saved_listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, listing_id)
);

-- Contact requests
CREATE TABLE contact_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES profiles(id),
  listing_id UUID NOT NULL REFERENCES listings(id),
  message TEXT,
  status TEXT CHECK (status IN ('pending', 'responded', 'closed')) DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Reviews
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  reviewer_id UUID NOT NULL REFERENCES profiles(id),
  rating INT CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(listing_id, reviewer_id)
);
```

### Row Level Security (RLS) Policies
```sql
-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_requests ENABLE ROW LEVEL SECURITY;

-- Profiles: users can read all, only update own
CREATE POLICY "Public profiles readable" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Listings: anyone can read active, only owner can edit
CREATE POLICY "Active listings readable" ON listings FOR SELECT USING (is_active = true);
CREATE POLICY "Owners manage own listings" ON listings FOR ALL USING (auth.uid() = owner_id);

-- Saved listings: users manage only their own
CREATE POLICY "Users manage own saved" ON saved_listings FOR ALL USING (auth.uid() = user_id);
```

---

## 🧠 AI Features Implementation

### 1. Natural Language Search (Primary AI Feature)

**Flow:**
```
User: "girls PG near Koramangala under 8000 with food"
          ↓
Groq (fast) parses intent → structured JSON
          ↓
Pgvector semantic search on embeddings
          ↓
PostGIS geo-filter if location detected
          ↓
Claude re-ranks + generates summary card
          ↓
Stream results to UI
```

**Intent Parsing Prompt (Groq):**
```typescript
const INTENT_PROMPT = `
You are a rental search parser for Indian cities.
Extract structured data from user queries about PG/flat/hostel rentals.

Return ONLY valid JSON, no explanation:
{
  "listing_type": "pg" | "flat" | "hostel" | "room" | null,
  "gender_preference": "male" | "female" | "any" | null,
  "city": string | null,
  "locality": string | null,
  "max_rent": number | null,
  "min_rent": number | null,
  "amenities": string[],
  "room_type": "single" | "double" | "triple" | null,
  "furnishing": "fully_furnished" | "semi_furnished" | "unfurnished" | null,
  "near_landmark": string | null
}

User query: {QUERY}
`;
```

### 2. Listing Summarizer (Claude)

Every listing when created or updated should:
1. Take raw landlord description + amenities array
2. Send to Claude API
3. Store `ai_summary` in DB

**Prompt:**
```typescript
const SUMMARIZE_PROMPT = `
You are a helpful assistant for NestMate, a rental platform for students and IT professionals in India.

Write a concise, friendly 2-3 sentence summary of this rental listing for young professionals.
Highlight the most attractive features. Be honest, not salesy.
Use simple English. Mention price if relevant.

Listing details:
Title: {TITLE}
Type: {TYPE}
Rent: ₹{RENT}/month
Locality: {LOCALITY}, {CITY}
Amenities: {AMENITIES}
Description: {DESCRIPTION}

Return only the summary text, no labels or formatting.
`;
```

### 3. NestMate AI Chat Widget

- Streaming responses using Claude API with `stream: true`
- System prompt must include: current city (from geo), user profile (if logged in), listing context
- Keep conversation history in React state (not DB) for privacy
- Max 10 turns before suggesting to browse listings

**System Prompt:**
```typescript
const CHAT_SYSTEM_PROMPT = `
You are NestMate Assistant, a helpful AI for students and IT professionals looking for PG accommodations in India.

You help users:
- Find suitable PG/flat/hostel listings
- Understand what to look for in a rental
- Estimate fair rent for different cities and localities
- Explain rental agreements and tenant rights in India
- Suggest questions to ask landlords

Current context:
- User city (detected): {CITY}
- User type: {USER_TYPE}

Rules:
- Always be friendly and concise
- Prices in Indian Rupees (₹)
- When suggesting listings, say "Let me show you some options" and call the search function
- Never make up listing details — only use real data
- If unsure, say so and suggest browsing listings
- Max response: 3 sentences unless explaining something complex
`;
```

### 4. Geo-Based Auto Detection

```typescript
// hooks/useGeoLocation.ts
export function useGeoLocation() {
  // 1. Try browser Geolocation API
  // 2. Reverse geocode with Nominatim (free, no key needed)
  // 3. Store detected city in localStorage + user profile
  // 4. Use as default filter on listings page
  
  const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/reverse';
  // Always add User-Agent header — Nominatim requires it
  // Rate limit: max 1 request/second — add debounce
}
```

---

## 🎨 UI/UX Requirements

### Design System
- **Primary Color:** `#FF6B35` (warm orange — energetic, approachable)
- **Secondary:** `#1A1A2E` (deep navy)
- **Accent:** `#16213E`
- **Success:** `#4CAF50`
- **Font Display:** `Sora` (headings)
- **Font Body:** `DM Sans` (body text)
- **Border Radius:** `12px` default, `20px` for cards
- **Shadow:** Soft multi-layer shadows, no harsh box shadows

### Key Pages

#### Landing Page `/`
- Hero with animated AI search bar (full width, center)
- Auto-detected city shown: *"Showing PGs in Bangalore"*
- City selector cards (Bangalore, Pune, Hyderabad, Chennai, Noida, Gurgaon, Mumbai, Delhi)
- How it works section (3 steps)
- Featured listings grid (6 cards)
- Testimonials
- Footer with city links (SEO)

#### Listings Page `/listings`
- Split view: Left filters sidebar + Right listings grid + Map toggle button
- Filters: City, Locality, Type (PG/Flat/Hostel), Gender, Rent range slider, Amenities checkboxes
- Sort: Newest, Price low-high, Distance (if geo enabled)
- Infinite scroll (NOT pagination — better UX on mobile)
- Each card: Thumbnail, Title, Locality, Rent/month, Gender badge, Amenities pills, Save button

#### Listing Detail `/listings/[id]`
- Image gallery (swipeable on mobile)
- AI Summary card (highlighted, Claude-generated)
- Full details: Location, Amenities, Rules, Landlord info
- Leaflet map with listing pin + nearby landmarks
- Contact button (WhatsApp deeplink OR in-app message)
- Similar listings (vector similarity from Pgvector)

#### AI Search Page `/search`
- Full-width search input
- Shows parsed intent as chips: *City: Bangalore · Type: PG · Max: ₹8000 · Amenities: WiFi, Food*
- Results with AI explanation: *"Here are 8 PGs matching your search near Koramangala"*
- Map view of results

#### Dashboard `/dashboard`
- Tabs: Saved Listings | My Listings | Contact Requests
- Landlords see: listing stats (views, contacts)
- Tenants see: saved listings, contact history

### Mobile-First Rules
- All pages must work perfectly on 375px width
- Touch targets minimum 44x44px
- No hover-only interactions
- Bottom navigation bar on mobile (Home, Search, Map, Saved, Profile)
- Swipeable image galleries

---

## 🔐 Auth Flow

```
Landing page
    ↓
"Sign in" click
    ↓
Supabase Auth UI (Google OAuth preferred)
    ↓
After login → check if profile complete
    ↓ No          ↓ Yes
Onboarding    → Dashboard or back to last page
(user_type, gender, city, occupation)
```

### Onboarding Steps (after first login)
1. Are you a **Tenant** or **Landlord**?
2. What's your **gender**? (for filtering relevant listings)
3. Which **city** are you looking in?
4. What's your **occupation**? (Student / Working Professional)

Store all in `profiles` table. Skip-able but encourage completion.

---

## ⚡ Performance Requirements

### Image Strategy
```typescript
// ALWAYS use Next.js Image component
import Image from 'next/image';

<Image
  src={supabaseStorageUrl}
  alt={listing.title}
  width={400}
  height={300}
  loading="lazy"
  placeholder="blur"
  blurDataURL={generateBlurPlaceholder()}
/>

// Supabase Storage URL pattern for transformations:
// https://{project}.supabase.co/storage/v1/render/image/public/listings/{file}?width=400&quality=75
```

### Caching Strategy
```typescript
// Static city pages — regenerate every 1 hour
export const revalidate = 3600;

// Listing detail — regenerate every 15 min
export const revalidate = 900;

// AI search results — never cache (always fresh)
// Listings browse — React Query with 5 min stale time
```

### Bundle Rules
- Max initial JS bundle: 150KB gzipped
- Leaflet map — dynamic import (not in initial bundle)
- AI chat widget — lazy load on user interaction
- Framer Motion — only import what you use

---

## 🌍 Geo Features

### Listing Creation (Landlord)
1. Landlord types address
2. Nominatim geocodes → returns lat/lng
3. Store as PostGIS `GEOGRAPHY(POINT)` in DB
4. Show pin on map for confirmation

### Listing Search (Tenant)
```sql
-- Find listings within X km of a point
SELECT *, 
  ST_Distance(geo_location, ST_MakePoint($lng, $lat)::geography) as distance_meters
FROM listings
WHERE 
  ST_DWithin(geo_location, ST_MakePoint($lng, $lat)::geography, $radius_meters)
  AND is_active = true
ORDER BY distance_meters ASC;
```

### Auto City Detection
```typescript
// Priority order:
1. User's saved city in profile (if logged in)
2. Browser Geolocation API → Nominatim reverse geocode
3. IP geolocation (free: ip-api.com, no key needed)
4. Default: Bangalore
```

---

## 📧 Email Notifications (Resend)

Trigger emails for:
- Welcome email on signup
- Contact request received (to landlord)
- New listing in saved city (weekly digest, opt-in)
- Listing verification approved

Template approach: React Email components in `/packages/emails/`

---

## 🔒 Security Rules

### NEVER do these:
- Never expose Supabase service key to frontend
- Never skip RLS on any table
- Never store passwords — use Supabase Auth only
- Never call AI APIs directly from frontend — always through API routes or Edge Functions
- Never log user PII (phone numbers, emails) in console
- Never store sensitive data in localStorage (use Supabase Auth session only)

### Always do these:
- Validate all inputs with Zod on both client and server
- Sanitize all user-generated content before display
- Rate limit AI endpoints (max 10 requests/min per user)
- Verify file types before Supabase Storage upload (images only: jpg, png, webp)
- Check `auth.uid()` in all Supabase queries from Edge Functions
- Add CORS headers to all API routes

---

## 📏 Code Quality Rules

### TypeScript
```typescript
// ALWAYS type everything explicitly
// NO `any` types — use `unknown` and narrow
// Export all types from packages/validators

// Good
const listing: Listing = await getListing(id);

// Bad
const listing: any = await getListing(id);
```

### File Naming
```
Components:     PascalCase     → ListingCard.tsx
Hooks:          camelCase      → useListings.ts
Utils:          camelCase      → formatRent.ts
API routes:     kebab-case     → ai-search/route.ts
DB migrations:  snake_case     → 001_initial_schema.sql
```

### Component Rules
```typescript
// ALWAYS:
// - Add loading state
// - Add error state  
// - Add empty state
// - Make it mobile-first

// Example pattern:
export function ListingGrid({ cityId }: { cityId: string }) {
  const { data, isLoading, error } = useListings({ cityId });
  
  if (isLoading) return <ListingGridSkeleton />;
  if (error) return <ErrorState message={error.message} />;
  if (!data?.length) return <EmptyState city={cityId} />;
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {data.map(listing => <ListingCard key={listing.id} listing={listing} />)}
    </div>
  );
}
```

### API Route Pattern (tRPC)
```typescript
// Every router must:
// 1. Validate input with Zod
// 2. Check auth where required
// 3. Handle errors properly
// 4. Return typed response

export const listingsRouter = router({
  search: publicProcedure
    .input(searchSchema)       // Zod validation
    .query(async ({ input }) => {
      // DB call
      // Return typed data
    }),
  
  create: protectedProcedure   // Auth required
    .input(createListingSchema)
    .mutation(async ({ ctx, input }) => {
      // ctx.user is guaranteed here
    }),
});
```

---

## 🚫 What NOT To Do

| ❌ Don't | ✅ Do Instead |
|---|---|
| Use `pages/` router | Use `app/` router (Next.js 14) |
| Fetch in useEffect directly | Use React Query / tRPC |
| Store JWT in localStorage | Let Supabase Auth handle sessions |
| Call OpenAI for embeddings in real-time | Pre-compute on listing create/update |
| Load Leaflet in SSR | Dynamic import with `ssr: false` |
| Use `any` TypeScript type | Use Zod inferred types |
| Write raw SQL in components | Use Prisma / Supabase client |
| Commit `.env` files | Use `.env.example` with dummy values |
| Use `console.log` in production | Use proper error boundaries |
| Skip loading states | Always add skeleton loaders |
| Use Google Maps | Use Leaflet + OpenStreetMap (free) |
| Use Cloudinary (paid CDN) | Use Supabase Storage CDN (free) |
| Build separate backend server | Use Supabase Edge Functions + Next.js API routes |
| Skip RLS policies | Always enable RLS on every table |
| Paginate listings | Use infinite scroll (better mobile UX) |
| Use class components | Use functional components + hooks only |
| Hard-code city names | Pull from `cities` DB table |
| Skip mobile testing | Test every page at 375px width |
| Use `em`/`rem` inconsistently | Use Tailwind spacing scale only |
| Import all of framer-motion | Import only what you use |
| Skip error boundaries | Wrap every major page section |

---

## 🌱 Seed Data

Create seed data for:
- 8 major Indian cities with coordinates
- 50 sample listings across different types (PG, flat, hostel)
- 5 sample user profiles (2 landlords, 3 tenants)
- Mix of: all genders, rent ranges (₹3000–₹25000), localities

Seed file: `supabase/seed.sql`

---
# 🔒 Canonical Documentation Rules

Before implementing ANY feature, ALWAYS verify against official documentation.

## Official Sources of Truth

### Frontend
- Next.js App Router:
  https://nextjs.org/docs/app

- React Query v5:
  https://tanstack.com/query/latest

- Shadcn UI:
  https://ui.shadcn.com

### Backend
- Supabase JS v2:
  https://supabase.com/docs/reference/javascript/introduction

- Supabase SSR:
  https://supabase.com/docs/guides/auth/server-side/nextjs

- Supabase Edge Functions:
  https://supabase.com/docs/guides/functions

- tRPC v11:
  https://trpc.io/docs

### Database
- PostgreSQL:
  https://www.postgresql.org/docs/

- PostGIS:
  https://postgis.net/documentation/

- pgvector:
  https://github.com/pgvector/pgvector

  # Database Access Rules

- Prisma = relational CRUD only
- Supabase client = auth + realtime + storage
- Raw SQL / RPC = PostGIS + Pgvector queries

### AI
- Anthropic SDK:
  https://docs.anthropic.com

- Groq SDK:
  https://console.groq.com/docs

## Critical Rule

If implementation knowledge conflicts with AGENTS.md:
1. AGENTS.md architecture wins
2. Official docs win over model memory
3. NEVER use deprecated APIs
4. NEVER assume syntax from older versions

The AI must verify syntax before generating code.

# Before Writing Code

The AI must:
1. Check existing patterns in repo
2. Reuse existing architecture
3. Verify latest syntax from official docs
4. Avoid introducing new libraries unless necessary
5. Prefer consistency over cleverness

---

# 🚫 Deprecated / Forbidden Patterns

## Next.js
- Do NOT use Pages Router
- Do NOT use getServerSideProps
- Do NOT use getInitialProps

## Supabase
- Do NOT use auth-helpers package (deprecated)
- Use @supabase/ssr only

## React Query
- Do NOT use React Query v3/v4 syntax
- Use TanStack Query v5 patterns only

## React
- Do NOT use client-side fetch in useEffect for primary data
- Use Server Components where possible

## Prisma
- Do NOT use Prisma for PostGIS queries
- Use raw SQL or Supabase RPC for geo queries

---
## 🔑 Environment Variables

Document ALL env vars in `.env.example`:
```bash
# Supabase (required)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key   # NEVER expose to frontend

# AI (required)
ANTHROPIC_API_KEY=your_claude_api_key
GROQ_API_KEY=your_groq_api_key                    # Free tier

# Email (required)
RESEND_API_KEY=your_resend_api_key

# App (required)
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=NestMate

# Optional / Feature Flags
NEXT_PUBLIC_ENABLE_AI_CHAT=true
NEXT_PUBLIC_ENABLE_MAP=true
NEXT_PUBLIC_DEFAULT_CITY=bangalore
```

---

## 📋 Build Order (Agent Task Sequence)

Follow this exact order to avoid dependency issues:

```
Phase 1 — Foundation
  1. Initialize Turborepo monorepo
  2. Setup packages/validators (Zod schemas)
  3. Setup packages/db (Prisma schema)
  4. Run Supabase migrations (schema + RLS)
  5. Seed database

Phase 2 — Backend
  6. Setup Supabase client (browser + server)
  7. Setup tRPC router skeleton
  8. Build listings CRUD API
  9. Build auth flow (Supabase Auth + profiles)

Phase 3 — AI Layer
  10. Build packages/ai (Claude + Groq wrappers)
  11. Build embedding generation (on listing create)
  12. Build AI search endpoint
  13. Build chatbot streaming endpoint

Phase 4 — Frontend Core
  14. Build layout (Navbar, Footer)
  15. Build landing page
  16. Build listings browse page + filters
  17. Build listing detail page
  18. Build map component (Leaflet)

Phase 5 — Frontend AI
  19. Build AI search bar component
  20. Build AI chat widget
  21. Build geo detection hook

Phase 6 — Auth & Dashboard
  22. Build login/register pages
  23. Build onboarding flow
  24. Build user dashboard
  25. Build landlord listing creation form

Phase 7 — Polish
  26. Add skeleton loaders to all pages
  27. Add error boundaries
  28. Mobile responsive pass (375px test)
  29. Performance audit (Lighthouse > 85)
  30. Setup GitHub Actions CI/CD
```

---

## 📚 Documentation Requirements

Every module must have:
- **Inline JSDoc** on all exported functions
- **README.md** in each package explaining purpose + usage
- **Storybook stories** for every UI component
- **API docs** auto-generated via tRPC + Docusaurus

Documentation site pages (in `apps/docs/`):
1. Introduction & Getting Started
2. Architecture Overview (with diagram)
3. Database Schema (auto-generated from Prisma)
4. AI Features Guide
5. API Reference (tRPC endpoints)
6. Component Library (link to Storybook)
7. Deployment Guide
8. Environment Variables Reference
9. Contributing Guide

---

## ✅ Definition of Done

A feature is complete when:
- [ ] TypeScript compiles with zero errors
- [ ] ESLint passes with zero warnings
- [ ] Works on mobile (375px) and desktop (1440px)
- [ ] Loading state implemented
- [ ] Error state implemented  
- [ ] Empty state implemented
- [ ] Zod validation on all inputs
- [ ] RLS policy covers the data accessed
- [ ] JSDoc comments on exported functions
- [ ] Storybook story (for UI components)
- [ ] No `console.log` left in code
- [ ] No hardcoded values (use env vars or constants)

## Current Build Order Override

The active implementation order is updated as follows:

1. Phase 1 - Foundation: initialize the monorepo, validators, shared UI shell, `apps/web` Next.js 14 App Router, Tailwind, providers, and typed mock data contracts.
2. Phase 2 - Frontend Core: build layout, landing page, listings browse, listing detail, and map shell one feature at a time. Test each feature with typecheck, lint, build, and mobile 375px review before moving on.
3. Phase 3 - Frontend AI + Geo UX: build AI search bar, AI search results, geo detection hook, and chat widget shell one feature at a time.
4. Phase 4 - Auth & Dashboard UI: build login/register, onboarding, dashboard, and landlord listing creation UI against typed mock/session states.
5. Phase 5 - Backend/API Contracts: add Supabase browser/server clients, tRPC skeleton, listings CRUD API, and auth/profile flows, replacing frontend mocks feature by feature.
6. Phase 6 - AI Layer Integration: connect Claude, Groq, embeddings, AI search, and chatbot streaming endpoints to the existing frontend shells.
7. Phase 7 - Database Finalization: finalize `packages/db`, Supabase migrations, PostGIS/Pgvector RPC/raw SQL, seed data, and RLS verification last.
8. Phase 8 - Polish: skeleton loaders, error boundaries, responsive pass, performance audit, and CI/CD.

---

*Last updated: NestMate v1.0 — Built for students and professionals finding their home away from home across India 🇮🇳*
