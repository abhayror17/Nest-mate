# Phase 3 — Frontend AI + Geo UX Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Wire AI search (Groq intent parsing + Claude explanation), geo location detection, and the NestMate chat widget into the frontend, replacing mock data on the search page with AI-driven results.

**Architecture:** The AI layer (`packages/ai`) is already written — Groq intent parsing, Claude chat streaming, embeddings, and prompts all exist. This phase adds API routes in `apps/web/app/api/` that call those packages, frontend hooks in `apps/web/hooks/` that consume those APIs, and UI components that display AI-driven results. Geo detection uses the browser Geolocation API + Nominatim reverse geocode, cached in localStorage. All AI calls go through Next.js API routes (never directly from the client). No Supabase, tRPC, or database connections yet — search results use mock data filtered by parsed intent for now (real DB integration comes in Phase 5/6).

**Tech Stack:** Next.js 14 App Router API routes (`app/api/`), `packages/ai` (Groq, Claude, prompts), `packages/validators` (Zod schemas), browser Geolocation API + Nominatim (geocoding), `@tanstack/react-query`, Tailwind CSS, dynamic imports for Leaflet.

---

### Task 1: Create `useGeoLocation` hook

**Files:**
- Create: `apps/web/hooks/useGeoLocation.ts`
- Create: `apps/web/hooks/index.ts`

**Context:** AGENTS.md specifies a priority-based auto-detection system: 1) user's saved city in profile (not wired yet — skip), 2) browser Geolocation API → Nominatim reverse geocode, 3) IP geolocation fallback (ip-api.com, free, no key), 4) default: Bangalore. Store detected city in localStorage to avoid re-detecting every page load.

**Step 1: Create `apps/web/hooks/useGeoLocation.ts`**

The hook must:
- Check localStorage for a cached `nestmate_detected_city` on mount
- If cached and younger than 24 hours, use it immediately
- If not cached, try browser Geolocation API
- On success, reverse-geocode with Nominatim (add `User-Agent: NestMate/1.0` header, rate-limit to 1 req/s)
- On Geolocation failure, fall back to ip-api.com (no key needed)
- Store the result `{ city, locality, lat, lng }` in localStorage with a timestamp
- Return `{ detectedCity, isLoading, error, refreshGeo }`

```typescript
"use client";

import { useCallback, useEffect, useState } from "react";

export type GeoResult = {
  city: string;
  locality: string | null;
  lat: number;
  lng: number;
};

type CachedGeo = GeoResult & { timestamp: number };

const CACHE_KEY = "nestmate_geo";
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const NOMINATIM_URL = "https://nominatim.openstreetmap.org/reverse";

async function reverseGeocode(lat: number, lng: number): Promise<GeoResult> {
  const url = `${NOMINATIM_URL}?lat=${lat}&lon=${lng}&format=json&addressdetails=1`;
  const res = await fetch(url, {
    headers: { "User-Agent": "NestMate/1.0" },
  });
  if (!res.ok) throw new Error("Reverse geocode failed");
  const data = await res.json();
  const addr = data.address ?? {};
  const city =
    addr.city ?? addr.town ?? addr.village ?? addr.county ?? addr.state ?? "Unknown";
  return { city, locality: addr.suburb ?? addr.neighbourhood ?? null, lat, lng };
}

async function ipFallback(): Promise<GeoResult> {
  const res = await fetch("http://ip-api.com/json/", {
    headers: { "User-Agent": "NestMate/1.0" },
  });
  if (!res.ok) throw new Error("IP geolocation failed");
  const data = await res.json();
  if (data.status !== "success") throw new Error("IP geolocation unsuccessful");
  return { city: data.city, locality: null, lat: data.lat, lng: data.lon };
}

function loadCache(): GeoResult | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const cached: CachedGeo = JSON.parse(raw);
    if (Date.now() - cached.timestamp > CACHE_TTL_MS) {
      localStorage.removeItem(CACHE_KEY);
      return null;
    }
    return { city: cached.city, locality: cached.locality, lat: cached.lat, lng: cached.lng };
  } catch {
    return null;
  }
}

function saveCache(result: GeoResult): void {
  try {
    const cached: CachedGeo = { ...result, timestamp: Date.now() };
    localStorage.setItem(CACHE_KEY, JSON.stringify(cached));
  } catch {
    // localStorage unavailable (private browsing, etc.)
  }
}

export function useGeoLocation() {
  const [detectedCity, setDetectedCity] = useState<GeoResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const detect = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    // 1. Check cache
    const cached = loadCache();
    if (cached) {
      setDetectedCity(cached);
      setIsLoading(false);
      return;
    }

    // 2. Browser Geolocation
    if ("geolocation" in navigator) {
      try {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) =>
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            timeout: 10000,
            enableHighAccuracy: false,
          }),
        );
        const result = await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
        saveCache(result);
        setDetectedCity(result);
        setIsLoading(false);
        return;
      } catch {
        // Fall through to IP fallback
      }
    }

    // 3. IP fallback
    try {
      const result = await ipFallback();
      saveCache(result);
      setDetectedCity(result);
    } catch (ipErr) {
      setError(ipErr instanceof Error ? ipErr.message : "Could not detect location");
      // Default: Bangalore coordinates
      const fallback: GeoResult = { city: "Bangalore", locality: null, lat: 12.9716, lng: 77.5946 };
      setDetectedCity(fallback);
    }

    setIsLoading(false);
  }, []);

  useEffect(() => {
    detect();
  }, [detect]);

  return { detectedCity, isLoading, error, refreshGeo: detect };
}
```

**Step 2: Create `apps/web/hooks/index.ts`**

```typescript
export { useGeoLocation } from "./useGeoLocation";
export type { GeoResult } from "./useGeoLocation";
```

**Step 3: Run typecheck**

```bash
cd apps/web && npx tsc --noEmit
```

Expected: exit code 0, zero errors.

**Step 4: Commit**

```bash
git add apps/web/hooks/
git commit -m "feat: add useGeoLocation hook with Nominatim reverse geocode and IP fallback"
```

---

### Task 2: Create `useAISearch` hook

**Files:**
- Create: `apps/web/hooks/useAISearch.ts`
- Modify: `apps/web/hooks/index.ts`

**Context:** The AI search hook encapsulates the search lifecycle: send query to `/api/ai/search`, receive parsed intent + AI explanation + filtered listings. Currently the API route doesn't exist yet (Task 3 builds it), so this hook will call it and handle loading/error states. It also exposes a `search` function for the AI search bar to call, and maintains the current result state.

**Step 1: Create `apps/web/hooks/useAISearch.ts`**

```typescript
"use client";

import { useMutation } from "@tanstack/react-query";
import type { Listing } from "@/lib/types";

export type AISearchResult = {
  query: string;
  parsedIntent: {
    listingType: string | null;
    genderPreference: string | null;
    city: string | null;
    locality: string | null;
    maxRent: number | null;
    minRent: number | null;
    amenities: string[];
    roomType: string | null;
    furnishing: string | null;
    nearLandmark: string | null;
  };
  aiExplanation: string;
  listings: Listing[];
};

async function fetchSearch(query: string): Promise<AISearchResult> {
  const res = await fetch("/api/ai/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.error ?? `Search failed (${res.status})`);
  }

  return res.json();
}

export function useAISearch() {
  const mutation = useMutation<AISearchResult, Error, string>({
    mutationFn: fetchSearch,
  });

  return {
    search: mutation.mutate,
    searchAsync: mutation.mutateAsync,
    result: mutation.data,
    isLoading: mutation.isPending,
    error: mutation.error,
    reset: mutation.reset,
  };
}
```

**Step 2: Update `apps/web/hooks/index.ts` to export the new hook**

```typescript
export { useGeoLocation } from "./useGeoLocation";
export type { GeoResult } from "./useGeoLocation";

export { useAISearch } from "./useAISearch";
export type { AISearchResult } from "./useAISearch";
```

**Step 3: Run typecheck**

```bash
cd apps/web && npx tsc --noEmit
```

Expected: exit code 0, zero errors.

**Step 4: Commit**

```bash
git add apps/web/hooks/useAISearch.ts apps/web/hooks/index.ts
git commit -m "feat: add useAISearch hook with mutation for /api/ai/search"
```

---

### Task 3: Create `/api/ai/search` API route

**Files:**
- Create: `apps/web/app/api/ai/search/route.ts`
- Create: `apps/web/app/api/ai/search/route.ts` (empty intermediate dirs)
- Modify: `apps/web/package.json` (add `@nestmate/ai` dependency)

**Context:** This is the core AI search endpoint. It must:
1. Accept a `{ query: string }` body, validated with `searchSchema` from `@nestmate/validators`
2. Call `parseIntent(query)` from `packages/ai` via Groq → get structured intent
3. Filter mock data (`sampleListings`) against the parsed intent to simulate real DB filtering
4. Call `complete()` from `packages/ai` via Claude to generate an AI explanation of the results
5. Return `{ query, parsedIntent, aiExplanation, listings }` as JSON

**Step 1: Add `@nestmate/ai` dependency to web app**

In `apps/web/package.json`, add to `dependencies`:

```json
"@nestmate/ai": "file:../../packages/ai"
```

Then install:

```bash
cd apps/web && npm install
```

Expected: package installed without errors.

**Step 2: Create `apps/web/app/api/ai/search/route.ts`**

The directory structure must be `app/api/ai/search/route.ts` (Next.js App Router file-based routing).

```typescript
import { NextRequest, NextResponse } from "next/server";
import { searchSchema } from "@nestmate/validators";
import { parseIntent, complete } from "@nestmate/ai";
import { sampleListings } from "@/lib/mockData";
import type { Listing } from "@/lib/types";

function filterByIntent(listings: Listing[], intent: Record<string, any>): Listing[] {
  return listings.filter((l) => {
    // listingType filter
    if (intent.listingType && l.listingType !== intent.listingType) return false;

    // genderPreference filter
    if (intent.genderPreference && intent.genderPreference !== "any") {
      if (l.genderPreference !== intent.genderPreference && l.genderPreference !== "any") return false;
    }

    // city filter
    if (intent.city) {
      const cityLower = intent.city.toLowerCase();
      if (!l.city.toLowerCase().includes(cityLower)) return false;
    }

    // locality filter
    if (intent.locality) {
      const locLower = intent.locality.toLowerCase();
      if (!l.locality.toLowerCase().includes(locLower)) return false;
    }

    // rent range
    if (intent.maxRent && l.rentMonthly > intent.maxRent) return false;
    if (intent.minRent && l.rentMonthly < intent.minRent) return false;

    // roomType
    if (intent.roomType && l.roomType !== intent.roomType) return false;

    // furnishing
    if (intent.furnishing && l.furnishing !== intent.furnishing) return false;

    // amenities (match at least one requested amenity)
    if (intent.amenities?.length) {
      const hasAny = intent.amenities.some(
        (a: string) => l.amenities.includes(a) || l.amenities.some((la) => la.toLowerCase().includes(a.toLowerCase()))
      );
      if (!hasAny) return false;
    }

    return true;
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = searchSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid search request", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const query = parsed.data.query ?? "";
    if (!query.trim()) {
      return NextResponse.json({ error: "Search query is required" }, { status: 400 });
    }

    // 1. Parse intent via Groq
    const intent = await parseIntent(query);

    // 2. Filter mock listings by intent
    const filtered = filterByIntent(sampleListings, intent);

    // 3. Generate AI explanation via Claude
    const resultCount = filtered.length;
    const explanationPrompt = `The user searched: "${query}". Found ${resultCount} result(s). Provide a 1-sentence friendly summary of what these results represent for a student or IT professional looking for housing in India.`;
    const aiExplanation = await complete(
      "You are a friendly rental assistant for NestMate, a platform for students and IT professionals in India.",
      explanationPrompt,
    );

    return NextResponse.json({
      query,
      parsedIntent: intent,
      aiExplanation,
      listings: filtered,
    });
  } catch (error) {
    console.error("AI search error:", error);
    return NextResponse.json(
      { error: "AI search failed. Please try again." },
      { status: 500 },
    );
  }
}
```

**Step 3: Create `.env.example` entries if not present**

Ensure `.env.example` has these entries for the AI APIs:

```bash
# AI (required)
ANTHROPIC_API_KEY=your_claude_api_key
GROQ_API_KEY=your_groq_api_key
OPENAI_API_KEY=your_openai_api_key
```

**Step 4: Run typecheck**

```bash
cd apps/web && npx tsc --noEmit
```

Expected: exit code 0, zero errors.

If errors occur about missing module declarations for `@nestmate/ai`, check that:
- `apps/web/tsconfig.json` includes `paths` for workspace packages
- The package is installed correctly
- The `tsconfig.base.json` at root allows cross-package imports

**Step 5: Commit**

```bash
git add apps/web/app/api/ apps/web/package.json
git commit -m "feat: add /api/ai/search endpoint with Groq intent parsing and Claude explanation"
```

---

### Task 4: Create `/api/ai/chat` streaming endpoint

**Files:**
- Create: `apps/web/app/api/ai/chat/route.ts`
- Create: `apps/web/app/api/ai/chat/route.ts`

**Context:** AGENTS.md specifies a streaming chatbot using Claude with `stream: true`. The endpoint accepts a `{ messages, city, userType }` request, builds the system prompt from `CHAT_SYSTEM_PROMPT` (replacing `{CITY}` and `{USER_TYPE}`), and returns a streaming text/event-stream response.

**Step 1: Create `apps/web/app/api/ai/chat/route.ts`**

```typescript
import { NextRequest } from "next/server";
import { chatRequestSchema } from "@nestmate/validators";
import { chatStream, CHAT_SYSTEM_PROMPT } from "@nestmate/ai";

export const runtime = "edge";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = chatRequestSchema.safeParse(body);

    if (!parsed.success) {
      return new Response(
        JSON.stringify({ error: "Invalid request", details: parsed.error.flatten() }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    const { messages, city, userType } = parsed.data;

    // Build system prompt with context
    const systemPrompt = CHAT_SYSTEM_PROMPT
      .replace("{CITY}", city ?? "your area")
      .replace("{USER_TYPE}", userType ?? "student or professional");

    // Create streaming response
    const stream = chatStream(messages, systemPrompt);
    const encoder = new TextEncoder();

    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text: chunk })}\n\n`));
          }
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
        } catch (error) {
          const errMsg = error instanceof Error ? error.message : "Stream error";
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: errMsg })}\n\n`));
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: "Chat request failed" }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
}
```

**Step 2: Run typecheck**

```bash
cd apps/web && npx tsc --noEmit
```

Expected: exit code 0, zero errors.

**Step 3: Commit**

```bash
git add apps/web/app/api/ai/chat/
git commit -m "feat: add /api/ai/chat streaming endpoint with Claude"
```

---

### Task 5: Rebuild the search page with AI results

**Files:**
- Modify: `apps/web/app/search/page.tsx`
- Create: `apps/web/components/ai/AIIntentChips.tsx`
- Create: `apps/web/components/ai/AISearchResults.tsx`

**Context:** The current search page is a shell with mock data. This task rebuilds it to:
1. On load, if `?q=` is present, call `useAISearch` to fetch results
2. Show parsed intent as chips (City: Bangalore · Type: PG · Max: ₹8000)
3. Show AI explanation banner: "Here are 8 PGs matching your search..."
4. Show filtered listings in the `ListingGrid`
5. Add a "Show map" toggle that overlays the `MapView` with listing markers
6. Maintain the existing `AISearchBar` at the top

**Step 1: Create `apps/web/components/ai/AIIntentChips.tsx`**

```typescript
"use client";

import { X } from "lucide-react";

type AIIntentChipsProps = {
  intent: Record<string, any>;
  onRemove?: (key: string) => void;
};

const LABEL_MAP: Record<string, string> = {
  listingType: "Type",
  genderPreference: "Gender",
  city: "City",
  locality: "Locality",
  maxRent: "Max Rent",
  minRent: "Min Rent",
  roomType: "Room",
  furnishing: "Furnishing",
  nearLandmark: "Near",
};

function formatValue(key: string, value: any): string {
  if (value === null || value === undefined) return "";
  if (key === "maxRent") return `₹${(value as number).toLocaleString("en-IN")}`;
  if (key === "minRent") return `₹${(value as number).toLocaleString("en-IN")}`;
  if (key === "amenities" && Array.isArray(value)) return value.join(", ");
  if (typeof value === "string") {
    return value
      .replace(/_/g, " ")
      .replace(/\b\w/g, (c: string) => c.toUpperCase());
  }
  return String(value);
}

export function AIIntentChips({ intent, onRemove }: AIIntentChipsProps) {
  const chips = Object.entries(intent).filter(
    ([key, value]) =>
      value !== null &&
      value !== undefined &&
      !(Array.isArray(value) && value.length === 0) &&
      key !== "nearLandmark",
  );

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2" role="list" aria-label="Parsed search filters">
      {chips.map(([key, value]) => {
        const label = LABEL_MAP[key] ?? key;
        const display = formatValue(key, value);
        if (!display) return null;

        return (
          <span
            key={key}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-sm font-semibold text-primary"
            role="listitem"
          >
            <span className="text-primary/70">{label}:</span>
            {display}
            {onRemove ? (
              <button
                type="button"
                onClick={() => onRemove(key)}
                className="ml-0.5 rounded-full p-0.5 transition hover:bg-primary/20"
                aria-label={`Remove ${label} filter`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </span>
        );
      })}
    </div>
  );
}
```

**Step 2: Create `apps/web/components/ai/AISearchResults.tsx`**

```typescript
"use client";

import { Sparkles } from "lucide-react";
import { ListingGrid } from "@/components/listings/ListingGrid";
import type { AISearchResult } from "@/hooks/useAISearch";

type AISearchResultsProps = {
  result: AISearchResult;
};

export function AISearchResults({ result }: AISearchResultsProps) {
  return (
    <div className="space-y-6">
      {/* AI Explanation banner */}
      {result.aiExplanation ? (
        <div className="flex items-start gap-3 rounded-[20px] border border-primary/20 bg-primary/5 p-5">
          <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <p className="text-base font-semibold text-secondary">{result.aiExplanation}</p>
        </div>
      ) : null}

      {/* Result count */}
      <p className="text-sm font-bold text-secondary/60">
        {result.listings.length} result{result.listings.length !== 1 ? "s" : ""} found
      </p>

      {/* Listings grid */}
      <ListingGrid listings={result.listings} />
    </div>
  );
}
```

**Step 3: Rewrite `apps/web/app/search/page.tsx`**

```typescript
import { AISearchBar } from "@/components/ai/AISearchBar";

export const metadata = {
  title: "AI Search",
};

export default function SearchPage({ searchParams }: { searchParams: { q?: string } }) {
  const query = searchParams.q?.trim() ?? null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-3xl">
        <p className="text-sm font-bold uppercase tracking-wide text-primary">AI Search</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-secondary">Find stays with intent</h1>
        <p className="mt-3 text-secondary/70">
          Describe your ideal stay in natural language — we&apos;ll parse your intent and find the best matches.
        </p>
      </div>

      <AISearchBar />

      {/* Client-side search results component */}
      {query ? <SearchResults initialQuery={query} /> : null}
    </div>
  );
}

// Client component to handle the search lifecycle
import dynamic from "next/dynamic";

const SearchResults = dynamic(
  () => import("@/components/ai/SearchResultsWrapper"),
  { ssr: false, loading: () => <SearchSkeleton /> },
);

function SearchSkeleton() {
  return (
    <div className="my-7 space-y-6">
      <div className="h-16 w-full animate-pulse rounded-[20px] bg-surface" />
      <div className="h-5 w-40 animate-pulse rounded bg-surface" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-72 animate-pulse rounded-[20px] bg-surface" />
        ))}
      </div>
    </div>
  );
}
```

**Step 4: Create `apps/web/components/ai/SearchResultsWrapper.tsx`**

This is the client component that bridges the server page with the hooks:

```typescript
"use client";

import { useEffect } from "react";
import { useAISearch } from "@/hooks/useAISearch";
import { AIIntentChips } from "@/components/ai/AIIntentChips";
import { AISearchResults } from "@/components/ai/AISearchResults";
import dynamic from "next/dynamic";

const MapView = dynamic(
  () => import("@/components/map/MapView").then((mod) => mod.MapView),
  { ssr: false, loading: () => <div className="h-[300px] animate-pulse rounded-[20px] bg-surface" /> },
);

type SearchResultsWrapperProps = {
  initialQuery: string;
};

export default function SearchResultsWrapper({ initialQuery }: SearchResultsWrapperProps) {
  const { search, result, isLoading, error } = useAISearch();

  useEffect(() => {
    if (initialQuery) {
      search(initialQuery);
    }
  }, [initialQuery, search]);

  if (isLoading) {
    return (
      <div className="my-7 space-y-6">
        <div className="h-16 w-full animate-pulse rounded-[20px] bg-surface" />
        <div className="h-5 w-40 animate-pulse rounded bg-surface" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-72 animate-pulse rounded-[20px] bg-surface" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="my-7 rounded-[20px] border border-red-200 bg-red-50 p-6 text-center">
        <p className="font-bold text-red-700">Search failed</p>
        <p className="mt-2 text-sm text-red-600">{error.message}</p>
      </div>
    );
  }

  if (!result) return null;

  return (
    <div className="my-7 space-y-6">
      {/* Show the original query */}
      <div className="rounded-[20px] border border-line bg-white p-5">
        <p className="text-sm font-bold text-secondary/60">Your search</p>
        <p className="mt-1 font-display text-xl font-bold text-secondary">{result.query}</p>
      </div>

      {/* Parsed intent chips */}
      <AIIntentChips intent={result.parsedIntent} />

      {/* Map toggle button + map */}
      <details className="group">
        <summary className="cursor-pointer text-sm font-bold text-primary hover:text-primary/80">
          Show results on map
        </summary>
        <div className="mt-3">
          <MapView
            center={
              result.listings.length > 0
                ? [result.listings[0].latitude, result.listings[0].longitude]
                : [12.9716, 77.5946]
            }
            zoom={12}
            markers={result.listings.map((l) => ({
              lat: l.latitude,
              lng: l.longitude,
              popup: `<strong>${l.title}</strong><br/>₹${l.rentMonthly.toLocaleString("en-IN")}/month`,
            }))}
          />
        </div>
      </details>

      {/* AI results */}
      <AISearchResults result={result} />
    </div>
  );
}
```

**Step 5: Run typecheck**

```bash
cd apps/web && npx tsc --noEmit
```

Expected: exit code 0, zero errors.

**Step 6: Commit**

```bash
git add apps/web/app/search/ apps/web/components/ai/AIIntentChips.tsx apps/web/components/ai/AISearchResults.tsx apps/web/components/ai/SearchResultsWrapper.tsx
git commit -m "feat: rebuild search page with AI intent chips, explanation, results, and map toggle"
```

---

### Task 6: Create NestMate AI Chat Widget

**Files:**
- Create: `apps/web/components/ai/NestMateChat.tsx`
- Create: `apps/web/hooks/useChatStream.ts`

**Context:** AGENTS.md specifies a floating chat widget with streaming Claude responses. Key constraints:
- Max 10 turns before suggesting to browse listings
- Keep conversation history in React state (not DB)
- System prompt from `CHAT_SYSTEM_PROMPT` with city context from `useGeoLocation`
- Lazy load on user interaction (not in initial bundle)
- Use the `/api/ai/chat` streaming endpoint (Task 4)

**Step 1: Create `apps/web/hooks/useChatStream.ts`**

This hook manages the streaming SSE connection and message history:

```typescript
"use client";

import { useCallback, useRef, useState } from "react";
import type { ChatMessage } from "@nestmate/validators";

type UseChatStreamOptions = {
  city?: string;
  userType?: string;
  maxTurns?: number;
};

export function useChatStream(options: UseChatStreamOptions = {}) {
  const { city, userType, maxTurns = 10 } = options;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const sendMessage = useCallback(
    async (content: string) => {
      if (isStreaming) return;
      if (messages.length >= maxTurns * 2) {
        setError(
          "I've reached the limit of our conversation. Let me show you some listings to browse instead!"
        );
        return;
      }

      const userMessage: ChatMessage = { role: "user", content };
      const updatedMessages = [...messages, userMessage];
      setMessages(updatedMessages);
      setIsStreaming(true);
      setStreamingText("");
      setError(null);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch("/api/ai/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: updatedMessages,
            city,
            userType,
          }),
          signal: controller.signal,
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error ?? "Chat request failed");
        }

        const reader = res.body?.getReader();
        if (!reader) throw new Error("No response body");

        const decoder = new TextDecoder();
        let buffer = "";
        let fullResponse = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const data = line.slice(6).trim();
              if (data === "[DONE]") continue;
              try {
                const parsed = JSON.parse(data);
                if (parsed.error) {
                  setError(parsed.error);
                  break;
                }
                if (parsed.text) {
                  fullResponse += parsed.text;
                  setStreamingText(fullResponse);
                }
              } catch {
                // Skip malformed JSON chunks
              }
            }
          }
        }

        const assistantMessage: ChatMessage = { role: "assistant", content: fullResponse };
        setMessages((prev) => [...prev, assistantMessage]);
        setStreamingText("");
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Chat failed");
      } finally {
        setIsStreaming(false);
        abortRef.current = null;
      }
    },
    [messages, isStreaming, city, userType, maxTurns],
  );

  const clearMessages = useCallback(() => {
    setMessages([]);
    setStreamingText("");
    setError(null);
    abortRef.current?.abort();
  }, []);

  const stopStreaming = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  return {
    messages,
    streamingText,
    isStreaming,
    error,
    sendMessage,
    clearMessages,
    stopStreaming,
  };
}
```

**Step 2: Create `apps/web/components/ai/NestMateChat.tsx`**

```typescript
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MessageCircle, X, Send, Sparkles, ChevronDown } from "lucide-react";
import { useGeoLocation, useChatStream } from "@/hooks";
import { cn } from "@/lib/utils";

const SUGGESTIONS = [
  "Find PGs under ₹10000",
  "Girls hostel near Koramangala",
  "Single room for working professional",
  "What should I check before renting?",
];

export function NestMateChat() {
  const [isOpen, setIsOpen] = useState(false);
  const { detectedCity } = useGeoLocation();
  const { messages, streamingText, isStreaming, error, sendMessage, clearMessages, stopStreaming } =
    useChatStream({
      city: detectedCity?.city,
      userType: "tenant",
      maxTurns: 10,
    });

  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingText]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!input.trim() || isStreaming) return;
      sendMessage(input.trim());
      setInput("");
    },
    [input, isStreaming, sendMessage],
  );

  const handleSuggestion = useCallback(
    (suggestion: string) => {
      sendMessage(suggestion);
    },
    [sendMessage],
  );

  return (
    <>
      {/* Chat toggle button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full text-white shadow-soft transition-all hover:scale-105",
          isOpen ? "bg-secondary" : "bg-primary",
        )}
        aria-label={isOpen ? "Close chat" : "Open NestMate AI chat"}
      >
        {isOpen ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>

      {/* Chat panel */}
      {isOpen ? (
        <div className="fixed bottom-24 right-6 z-50 flex w-[380px] max-w-[calc(100vw-2rem)] flex-col rounded-[20px] border border-line bg-white shadow-soft">
          {/* Header */}
          <div className="flex items-center justify-between rounded-t-[20px] bg-primary px-5 py-4 text-white">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
              <span className="font-bold">NestMate AI</span>
            </div>
            <button
              type="button"
              onClick={clearMessages}
              className="text-sm text-white/70 hover:text-white"
              aria-label="Clear chat"
            >
              Clear
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4" style={{ maxHeight: "400px" }}>
            {detectedCity ? (
              <p className="text-center text-xs font-semibold text-secondary/50">
                Showing results for {detectedCity.city}
              </p>
            ) : null}

            {messages.length === 0 && !isStreaming ? (
              <div className="space-y-3 pt-4">
                <p className="text-center text-sm font-semibold text-secondary/60">
                  Hi! I&apos;m NestMate AI. Ask me anything about finding a place to stay!
                </p>
                <div className="grid grid-cols-1 gap-2">
                  {SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => handleSuggestion(suggestion)}
                      className="rounded-xl border border-line bg-surface px-4 py-2.5 text-left text-sm font-semibold text-secondary transition hover:border-primary/30 hover:bg-primary/5"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {messages.map((msg, i) => (
              <div
                key={i}
                className={cn(
                  "max-w-[85%] rounded-2xl px-4 py-3 text-sm",
                  msg.role === "user"
                    ? "ml-auto bg-primary text-white"
                    : "mr-auto bg-surface text-secondary",
                )}
              >
                {msg.content}
              </div>
            ))}

            {/* Streaming message */}
            {isStreaming && streamingText ? (
              <div className="mr-auto max-w-[85%] rounded-2xl bg-surface px-4 py-3 text-sm text-secondary">
                {streamingText}
                <span className="ml-0.5 inline-block animate-pulse">▊</span>
              </div>
            ) : null}

            {/* Streaming indicator (no text yet) */}
            {isStreaming && !streamingText ? (
              <div className="mr-auto max-w-[85%] rounded-2xl bg-surface px-4 py-3 text-sm text-secondary/50">
                <span className="inline-flex gap-1">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-primary/40" style={{ animationDelay: "0ms" }} />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-primary/40" style={{ animationDelay: "150ms" }} />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-primary/40" style={{ animationDelay: "300ms" }} />
                </span>
              </div>
            ) : null}

            {/* Error */}
            {error ? (
              <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            ) : null}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-line px-4 py-3">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about rentals..."
              className="min-w-0 flex-1 rounded-xl bg-surface px-4 py-2.5 text-sm font-semibold text-secondary outline-none placeholder:text-secondary/45"
              maxLength={500}
              disabled={isStreaming}
            />
            <button
              type="submit"
              disabled={!input.trim() || isStreaming}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-white transition hover:bg-[#e85f2d] disabled:opacity-50"
              aria-label="Send message"
            >
              {isStreaming ? (
                <button
                  type="button"
                  onClick={stopStreaming}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-500 text-white"
                  aria-label="Stop streaming"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : (
                <Send className="h-4 w-4" />
              )}
            </button>
          </form>

          {/* Turn counter */}
          {messages.length > 0 ? (
            <div className="flex items-center justify-center gap-1 border-t border-line px-4 py-2 text-xs text-secondary/40">
              <ChevronDown className="h-3 w-3" />
              <span>{Math.ceil((messages.length + 1) / 2)} / 10 turns used</span>
            </div>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
```

**Step 3: Update `apps/web/hooks/index.ts` to export `useChatStream`**

```typescript
export { useGeoLocation } from "./useGeoLocation";
export type { GeoResult } from "./useGeoLocation";

export { useAISearch } from "./useAISearch";
export type { AISearchResult } from "./useAISearch";

export { useChatStream } from "./useChatStream";
```

**Step 4: Add the chat widget to the root layout**

In `apps/web/app/layout.tsx`, import and render the chat widget (lazy loaded):

```typescript
import dynamic from "next/dynamic";

const NestMateChat = dynamic(
  () => import("@/components/ai/NestMateChat").then((mod) => mod.NestMateChat),
  { ssr: false },
);

// Inside RootLayout, after Footer:
<NestMateChat />
```

**Step 5: Run typecheck**

```bash
cd apps/web && npx tsc --noEmit
```

Expected: exit code 0, zero errors.

**Step 6: Commit**

```bash
git add apps/web/components/ai/NestMateChat.tsx apps/web/hooks/useChatStream.ts apps/web/hooks/index.ts apps/web/app/layout.tsx
git commit -m "feat: add NestMate AI chat widget with streaming Claude responses"
```

---

### Task 7: Verification Pass

**Files:** None — testing pass.

**Step 1: Typecheck**

```bash
cd apps/web && npx tsc --noEmit
```

Expected: exit code 0, zero errors.

Fix any type errors — common issues:
- Missing `@types/node` for `AbortController` (should already be installed)
- `packages/ai` missing from `tsconfig.json` paths
- Check that `apps/web/tsconfig.json` has `"@nestmate/ai"` accessible (workspaces should handle this)

**Step 2: Lint**

```bash
cd apps/web && npm run lint
```

Expected: zero warnings.

Fix any lint warnings:
- Remove unused imports
- Add proper `aria-label` attributes
- Fix any `any` types (prefer `Record<string, any>` for intent parsing or better typing)

**Step 3: Build**

```bash
cd apps/web && npm run build
```

Expected: successful build with zero errors.

Watch for:
- Leaflet SSR warnings — ensure all map imports use `dynamic(() => ..., { ssr: false })`
- `@nestmate/ai` imports not resolving — check that the package is in `apps/web/node_modules/@nestmate/ai` (symlinked via workspaces)

**Step 4: Mobile 375px review**

Check these pages/components at 375px viewport:

| Page/Component | What to check |
|---|---|
| Search page (`/search?q=girls+PG`) | AISearchBar wraps correctly, chips wrap, explanation card full-width, results grid 1 column, map toggle works |
| Chat widget | Panel doesn't overflow viewport (`max-width: calc(100vw - 2rem)`), input is usable, suggestions stack vertically, message bubbles max 85% width |
| Geo detection | Initial load shows skeleton, then detected city appears (or "Bangalore" fallback) |

**Step 5: Fix any issues found**

Iterate until clean. Common mobile fixes:
- Ensure `grid-cols-1` at base breakpoint
- Check `overflow-y-auto` on chat messages container
- Verify chat panel `right-6` doesn't overflow on 375px

**Step 6: Final commit**

```bash
git add -A
git commit -m "chore: verification pass — typecheck, lint, build, mobile 375px review"
```

---

## Summary of Files

| Action | File |
|--------|------|
| Create | `apps/web/hooks/useGeoLocation.ts` |
| Create | `apps/web/hooks/useAISearch.ts` |
| Create | `apps/web/hooks/useChatStream.ts` |
| Create | `apps/web/hooks/index.ts` |
| Create | `apps/web/app/api/ai/search/route.ts` |
| Create | `apps/web/app/api/ai/chat/route.ts` |
| Create | `apps/web/components/ai/AIIntentChips.tsx` |
| Create | `apps/web/components/ai/AISearchResults.tsx` |
| Create | `apps/web/components/ai/SearchResultsWrapper.tsx` |
| Create | `apps/web/components/ai/NestMateChat.tsx` |
| Modify | `apps/web/app/search/page.tsx` (rewrite) |
| Modify | `apps/web/app/layout.tsx` (add chat widget) |
| Modify | `apps/web/package.json` (add `@nestmate/ai` dep) |
| Modify | `.env.example` (ensure AI API keys documented) |

## Sequence

```
Task 1 (useGeoLocation hook)
  → Task 2 (useAISearch hook)
    → Task 3 (/api/ai/search endpoint)
      → Task 4 (/api/ai/chat streaming endpoint)
        → Task 5 (rebuild search page with AI results)
          → Task 6 (NestMate chat widget)
            → Task 7 (verification: typecheck → lint → build → mobile review)
              → Done
```

## Dependency Graph

```
Task 1 (useGeoLocation hook)
  └─ no deps

Task 2 (useAISearch hook)
  └─ depends on Task 3 (the endpoint it calls)

Task 3 (/api/ai/search)
  └─ depends on @nestmate/ai being installed

Task 4 (/api/ai/chat)
  └─ depends on @nestmate/ai being installed

Task 5 (search page rebuild)
  └─ depends on Task 2 (useAISearch hook) + Task 3 (endpoint)

Task 6 (chat widget)
  └─ depends on Task 1 (useGeoLocation for city context) + Task 4 (chat endpoint)

Task 7 (verification)
  └─ depends on all above tasks
```

**Important:** Tasks 1 and 2 can run in parallel. Tasks 3 and 4 can run in parallel after `@nestmate/ai` is installed. Task 5 depends on Tasks 2+3. Task 6 depends on Tasks 1+4. Task 7 is last.
