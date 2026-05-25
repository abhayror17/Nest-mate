# Phase 2 — Frontend Core Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Complete all Phase 2 frontend features per AGENTS.md — listing detail page, Leaflet map shell, and verification (typecheck, lint, build, mobile review).

**Architecture:** This is entirely client-rendered UI using `apps/web`'s existing mock data layer (`lib/types.ts` + `lib/mockData.ts`). No API routes or backend connections yet. The Leaflet map is dynamically imported with `ssr: false` to avoid server-side rendering issues.

**Tech Stack:** Next.js 14 App Router, Tailwind CSS, Tailwind colors (`primary: #FF6B35`, `secondary: #1A1A2E`), framer-motion (installed), leaflet + react-leaflet (to add), lucide-react icons.

---

### Task 1: Expand Listing Type with Detail Fields

**Files:**
- Modify: `apps/web/lib/types.ts`
- Modify: `apps/web/lib/mockData.ts`

**Context:** The current `Listing` type only has fields for card display. The detail page needs description, security deposit, furnishing status, floor info, coordinates, images array, thumbnail, featured status, view count, and similar listing IDs.

**Step 1: Expand the `Listing` type**

In `apps/web/lib/types.ts`, add these optional detail fields to `Listing`:

```typescript
export type Listing = {
  id: string;
  title: string;
  description?: string;
  aiSummary?: string;
  listingType: "pg" | "flat" | "hostel" | "room";
  genderPreference: "male" | "female" | "any";
  locality: string;
  city: string;
  state?: string;
  rentMonthly: number;
  securityDeposit?: number;
  isNegotiable?: boolean;
  roomType: "single" | "double" | "triple" | "dormitory";
  furnishing?: "fully_furnished" | "semi_furnished" | "unfurnished";
  floorNumber?: number;
  totalFloors?: number;
  amenities: string[];
  images: string[];
  thumbnailUrl?: string;
  isVerified: boolean;
  isFeatured?: boolean;
  viewsCount?: number;
  coordinates?: { lat: number; lng: number };
};
```

Keep the old `imageUrl` field for backward compat or remove it from the card and replace with `images[0]`.

**Step 2: Update `ListingCard.tsx`** to use `images[0]` instead of `imageUrl` and pass `coordinates` if available to any link. The card already uses `listing.imageUrl` — update to `listing.images[0] || listing.thumbnailUrl`.

**Step 3: Expand mock data** in `apps/web/lib/mockData.ts`:

Each listing in `featuredListings` gets expanded with:
- `description`: 2-3 sentence description of the property
- `aiSummary`: A Claude-like friendly summary string
- `securityDeposit`: e.g., 15000
- `furnishing`: one of the three values
- `floorNumber` / `totalFloors`
- `images`: array of 3-4 Unsplash URLs (first one same as current `imageUrl`)
- `coordinates`: realistic lat/lng for the locality
- `state`: the state for each city
- `viewsCount`: a random-ish number
- `isFeatured`: true for first 3

Remove the standalone `imageUrl` field from each listing object.

**Step 4: Check type usage**

After changes, run:
```bash
cd apps/web && npx tsc --noEmit
```
Expected: zero type errors.

**Step 5: Commit**

```bash
git add apps/web/lib/types.ts apps/web/lib/mockData.ts apps/web/components/listings/ListingCard.tsx
git commit -m "feat: expand Listing type with detail fields and enriched mock data"
```

---

### Task 2: Create Listing Detail Page (`[id]`)

**Files:**
- Create: `apps/web/app/listings/[id]/page.tsx`
- Create: `apps/web/components/listings/ListingDetail.tsx`

**Context:** This is the core conversion page. Users land here by clicking a listing card or navigating directly. AGENTS.md specifies: image gallery, AI Summary card (highlighted), full details (location, amenities, rules, landlord info), Leaflet map with pin, contact button, similar listings.

**Step 1: Create `apps/web/app/listings/[id]/page.tsx`**

This is the server component page shell:

```typescript
import { featuredListings } from "@/lib/mockData";
import { notFound } from "next/navigation";
import { ListingDetail } from "@/components/listings/ListingDetail";

export const metadata = {
  title: "Listing detail",
};

export default function ListingDetailPage({ params }: { params: { id: string } }) {
  const listing = featuredListings.find((item) => item.id === params.id);

  if (!listing) {
    notFound();
  }

  const similarListings = featuredListings
    .filter((item) => item.id !== listing.id && item.city === listing.city)
    .slice(0, 4);

  return <ListingDetail listing={listing} similarListings={similarListings} />;
}
```

**Step 2: Create `apps/web/components/listings/ListingDetail.tsx`**

This is a client component (has interactive elements: image gallery, save button, contact).

Sections:
1. **Breadcrumb** — "Listings / {city} / {title}" using `<Link>`
2. **Image Gallery** — Main large image + 3-4 smaller thumbnails below. Clicking a thumbnail swaps the main image. Use `next/image` with fill, 400x300 aspect. If no images, show a placeholder.
3. **Info Header Row** — Type badge, gender badge, verified badge, views count
4. **Title + Rent** — `font-display` title, rent prominently displayed, security deposit + negotiable flag
5. **AI Summary Card** — A highlighted card (border-primary bg-primary/5) with a `Sparkles` icon and the `aiSummary` text
6. **Quick Details Grid** — 2x2 or 2x3 grid showing: Room Type, Furnishing, Floor, Capacity, Negotiable, etc.
7. **Amenities** — Pills/chips styled same as ListingCard
8. **Location** — Address + locality + city. Map placeholder area (actual Leaflet map loaded in Task 4)
9. **Description** — Full text
10. **Contact Card** — Sticky? "Interested? Contact landlord" button with WhatsApp-style link. For now shows a placeholder "Contact info available after Phase 5 integration"
11. **Similar Listings** — Horizontal scroll or mini grid of 4 `ListingCard`s

Loading state: Show a skeleton with pulsing blocks matching the layout above.

**Step 3: Wire the listing card link**

The `ListingCard` already has `<a href={`/listings/${listing.id}`}>` — this already works. Verify it navigates correctly.

**Step 4: Run typecheck**

```bash
cd apps/web && npx tsc --noEmit
```
Expected: zero errors.

**Step 5: Commit**

```bash
git add apps/web/app/listings/\[id\]/ apps/web/components/listings/ListingDetail.tsx
git commit -m "feat: add listing detail page with image gallery, AI summary, and contact card"
```

---

### Task 3: Install Leaflet + Create Map Shell

**Files:**
- Modify: `apps/web/package.json` (add dependencies)
- Create: `apps/web/components/map/MapView.tsx`
- Create: `apps/web/components/map/GeoMarker.tsx`
- Create: `apps/web/components/map/index.ts`

**Context:** AGENTS.md specifies Leaflet.js + OpenStreetMap (free, no API key). The map must be dynamically imported with `ssr: false` because Leaflet requires `window`. Nominatim for geocoding but that's a later phase.

**Step 1: Install Leaflet packages**

Run:
```bash
cd apps/web && npm install leaflet react-leaflet
cd apps/web && npm install -D @types/leaflet
```

**Step 2: Configure `next.config.mjs`**

Add `leaflet` to transpilePackages if needed (probably not needed as it's a direct dep, not a workspace package). But do NOT add leaflet CSS to the global stylesheet — import it only in the map component via a dynamic CSS import.

Also add `*.tile.openstreetmap.org` and `unpkg.com` to `remotePatterns` if `next/image` is used for map tiles (we won't — Leaflet loads tiles via CSS/image URLs, not `next/image`).

**Step 3: Create `apps/web/components/map/MapView.tsx`**

```typescript
"use client";

import { useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix default marker icon issue with webpack/build
const defaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

type MapViewProps = {
  center: [number, number];
  zoom?: number;
  markers?: Array<{
    position: [number, number];
    label: string;
    description?: string;
  }>;
  className?: string;
};

export function MapView({ center, zoom = 14, markers = [], className }: MapViewProps) {
  return (
    <div className={className} style={{ height: "400px", borderRadius: "20px", overflow: "hidden" }}>
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={false}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {markers.map((marker, index) => (
          <Marker key={index} position={marker.position} icon={defaultIcon}>
            <Popup>
              <strong>{marker.label}</strong>
              {marker.description ? <p className="text-sm">{marker.description}</p> : null}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
```

**Step 4: Create `apps/web/components/map/GeoMarker.tsx`**

A thin wrapper or icon config export. For now just export the utility for creating custom markers when needed.

**Step 5: Create dynamic import in the ListingDetail**

In `ListingDetail.tsx`, import the map dynamically:

```typescript
import dynamic from "next/dynamic";

const MapView = dynamic(
  () => import("@/components/map/MapView").then((mod) => mod.MapView),
  { ssr: false, loading: () => <MapSkeleton /> },
);
```

Place the MapView in the location section with the listing's coordinates and a marker.

**Step 6: Run typecheck**

```bash
cd apps/web && npx tsc --noEmit
```
Expected: zero errors.

**Step 7: Commit**

```bash
git add apps/web/package.json apps/web/package-lock.json apps/web/components/map/
git commit -m "feat: add Leaflet map shell with MapView and dynamic client import"
```

---

### Task 4: Add Error/Loading Boundaries (Prerequisite for verification)

**Files:**
- Create: `apps/web/app/listings/[id]/loading.tsx`
- Create: `apps/web/app/listings/[id]/error.tsx`

**Context:** The AGENTS.md review flagged zero error/loading boundaries. Since Phase 2 requires verification (typecheck, lint, build, mobile review), we need these to pass UX requirements. Adding them now avoids failing the verification pass.

**Step 1: Create `apps/web/app/listings/[id]/loading.tsx`**

A skeleton loader matching the ListingDetail layout:
- Full-width skeleton blocks with `animate-pulse` Tailwind class
- Image area (4:3 ratio rectangle)
- Title + rent skeleton lines
- Detail grid skeleton blocks
- Similar listings skeleton cards

**Step 2: Create `apps/web/app/listings/[id]/error.tsx`**

```typescript
"use client";

export default function ListingError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-20 text-center">
      <h2 className="font-display text-2xl font-bold text-secondary">Something went wrong</h2>
      <p className="mt-3 text-secondary/70">{error.message}</p>
      <button onClick={reset} className="mt-6 rounded-full bg-primary px-6 py-3 font-bold text-white">
        Try again
      </button>
    </div>
  );
}
```

**Step 3: Create a global error boundary**

Create `apps/web/app/error.tsx` (catches errors in all routes):

Same pattern as listing error but more generic.

**Step 4: Commit**

```bash
git add apps/web/app/listings/\[id\]/loading.tsx apps/web/app/listings/\[id\]/error.tsx apps/web/app/error.tsx
git commit -m "feat: add error and loading boundaries for listing detail page"
```

---

### Task 5: Verification Pass (typecheck + lint + build + mobile review)

**Files:** None — this is a testing pass.

**Context:** AGENTS.md requires: "Test each feature with typecheck, lint, build, and mobile 375px review before moving on."

**Step 1: Typecheck**

```bash
cd apps/web && npx tsc --noEmit
```
Expected: exit code 0, zero errors.

If errors: fix them immediately, then rerun. Do NOT proceed until clean.

**Step 2: Lint**

```bash
cd apps/web && npm run lint
```
Expected: zero warnings. If warnings appear, fix them.

**Step 3: Build**

```bash
cd apps/web && npm run build
```
Expected: successful build. Note any warnings about Leaflet SSR — the dynamic import with `ssr: false` should silence these. If Leaflet CSS import causes build issues, move it to a client component-only CSS import pattern.

**Step 4: Mobile 375px review**

Review these pages at 375px viewport width (simulate via browser DevTools or check CSS manually):

| Page | What to check at 375px |
|------|----------------------|
| Listing Detail | Image gallery stacks correctly, info grid goes to single column, amenities wrap, contact button full-width, similar listings scrollable |
| Landing page | Already appears responsive from code review (flex-col on mobile, grid-cols-1) |
| Listings browse | Already responsive (grid-cols-1 at base) |

Specific CSS checks for ListingDetail:
- `.grid` for details should use `grid-cols-1 sm:grid-cols-2`
- `.flex` rows should wrap on mobile
- Map container should respect `100%` width
- Touch targets >= 44px (the Save button already has `h-11 w-11`)
- Font sizes: no text smaller than `text-xs` (12px)

**Step 5: Fix any issues found**

Document and fix all discovered issues. Iterate until clean.

**Step 6: Final commit**

```bash
git add -A
git commit -m "chore: verification pass — typecheck, lint, build, mobile 375px review"
```

---

## Summary of Files

| Action | File |
|--------|------|
| Modify | `apps/web/lib/types.ts` |
| Modify | `apps/web/lib/mockData.ts` |
| Modify | `apps/web/components/listings/ListingCard.tsx` |
| Create | `apps/web/app/listings/[id]/page.tsx` |
| Create | `apps/web/components/listings/ListingDetail.tsx` |
| Create | `apps/web/app/listings/[id]/loading.tsx` |
| Create | `apps/web/app/listings/[id]/error.tsx` |
| Create | `apps/web/app/error.tsx` |
| Create | `apps/web/components/map/MapView.tsx` |
| Create | `apps/web/components/map/GeoMarker.tsx` |
| Create | `apps/web/components/map/index.ts` |
| Modify | `apps/web/package.json` (add leaflet, react-leaflet, @types/leaflet) |
| Modify | `apps/web/next.config.mjs` (if needed for map tiles) |

## Sequence

```
Task 1 (types + mock data)
  → Task 2 (listing detail page + component)
    → Task 3 (Leaflet map shell)
      → Task 4 (error/loading boundaries)
        → Task 5 (verification: typecheck → lint → build → mobile review)
          → Done
```
