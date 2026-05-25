# Listings Page Features Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add filter sidebar, infinite scroll, map toggle, and create listing CTA to the `/listings` browse page.

**Architecture:** All state (filters, pagination, view mode) lives in the listings page client component. Filters filter `getAllListings()` via `useMemo`. Infinite scroll uses `IntersectionObserver`. Map toggle switches between `ListingGrid` and `MapView`. Create listing page renders existing `CreateListingForm`.

**Tech Stack:** Next.js 14 App Router, React, TailwindCSS, Leaflet, TypeScript, `framer-motion` (for drawer animation)

---

### Task 1: Create `FilterSidebar` component

**Files:**
- Create: `apps/web/components/listings/FilterSidebar.tsx`
- Modify: `apps/web/lib/types.ts` (add filter types)

**Step 1: Add filter types to types.ts**

Add to `apps/web/lib/types.ts`:
```ts
export type ListingFilters = {
  listingTypes: Listing["listingType"][];
  genderPreferences: Listing["genderPreference"][];
  city: string | null;
  minRent: number | null;
  maxRent: number | null;
  roomTypes: Listing["roomType"][];
  furnishing: Listing["furnishing"][] | null;
  amenities: string[];
};
```

**Step 2: Create FilterSidebar component**

Create `apps/web/components/listings/FilterSidebar.tsx`:
- Props: `filters: ListingFilters`, `onFilterChange: (filters: ListingFilters) => void`, `isOpen: boolean`, `onToggle: () => void` (for mobile)
- Desktop: fixed 260px sidebar on the left
- Mobile: slide-in drawer from left with `framer-motion` `AnimatePresence`, backdrop overlay
- Sections:
  - Listing Type: chip buttons for pg/flat/hostel/room
  - Gender Preference: chips for male/female/any
  - City: select dropdown from `majorCities`
  - Rent Range: min/max number inputs
  - Room Type: chips for single/double/triple/dormitory
  - Furnishing: chips for fully_furnished/semi_furnished/unfurnished
  - Amenities: chips for common amenities
- "Clear all" button at bottom
- Active filter count badge

**Step 3: Verify**
- Run `npm run lint` from `apps/web` (with `--max-warnings 100`)
- Run `npm run typecheck` from `apps/web`

---

### Task 2: Create `useInfiniteScroll` hook

**Files:**
- Create: `apps/web/hooks/useInfiniteScroll.ts`
- Modify: `apps/web/hooks/index.ts`

**Step 1: Create the hook**

Create `apps/web/hooks/useInfiniteScroll.ts`:
```ts
export function useInfiniteScroll(
  loadMore: () => void,
  hasMore: boolean,
  isLoading: boolean
): { sentinelRef: RefObject<HTMLDivElement> }
```
- Uses `IntersectionObserver` on a sentinel div
- Calls `loadMore` when sentinel enters viewport and `hasMore` is true and not loading
- Returns `sentinelRef`

**Step 2: Export from barrel**

Add to `apps/web/hooks/index.ts`:
```ts
export { useInfiniteScroll } from "./useInfiniteScroll";
```

**Step 3: Verify**
- Run `npm run typecheck` from `apps/web`

---

### Task 3: Rewrite `/listings/page.tsx` as client component with filters, infinite scroll, map toggle

**Files:**
- Modify: `apps/web/app/listings/page.tsx`
- Modify: `apps/web/components/listings/ListingGrid.tsx` (accept `as` prop for forwarded ref)

**Step 1: Rewrite listings page**

Convert to `"use client"` component with:
- State: `filters`, `viewMode` ("grid" | "map"), `displayCount` (starts at 6)
- `filteredListings` via `useMemo` using `getAllListings()` filtered by all filter criteria
- `displayedListings` via `useMemo` slicing `filteredListings` to `displayCount`
- `hasMore` computed from `displayCount < filteredListings.length`
- `loadMore` increments `displayCount` by 4
- `useInfiniteScroll` hook for intersection observer
- Header with: title, create listing CTA, filter toggle button (mobile), map/grid toggle
- Layout: sidebar (desktop) + main area
- Main area: grid of `ListingCard` or `MapView` depending on `viewMode`
- Sentinal div at bottom for infinite scroll

**Step 2: Adjust ListingGrid**

No structural changes needed but ensure it's flexible enough.

**Step 3: Verify**
- Run `npm run lint` from `apps/web`
- Run `npm run typecheck` from `apps/web`

---

### Task 4: Create `/listings/create` page

**Files:**
- Create: `apps/web/app/listings/create/page.tsx`

**Step 1: Create the page**

Create `apps/web/app/listings/create/page.tsx`:
- Simple wrapper page
- Renders existing `CreateListingForm`
- Has back navigation to `/listings`
- Metadata: title "List your property"

**Step 2: Add navbar CTA**

Modify `apps/web/components/layout/Navbar.tsx`:
- Add "List your property" link in the desktop nav items
- Add "List your property" button in the mobile bottom nav (replacing "Saved" or adding to it)

**Step 3: Verify**
- Run `npm run lint` from `apps/web`
- Run `npm run typecheck` from `apps/web`

---

### Task 5: Polish and verify

**Files:**
- Verify: all modified/created files

**Step 1: Run full verification**
```bash
npm run lint
npm run typecheck
```
From `apps/web` directory.

**Step 2: Manual review**
- Check filter sidebar works on desktop and mobile
- Check infinite scroll loads more listings
- Check map toggle shows/hides map
- Check create listing button navigates to form
