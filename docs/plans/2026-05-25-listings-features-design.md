# Listings Page Feature Design

## Overview
Overhaul the `/listings` browse page with filter sidebar, infinite scroll, map toggle, and a create listing CTA.

## Features

### 1. Filter Sidebar
- **Desktop**: 260px left sidebar with sections:
  - Listing Type (chip buttons: PG, Flat, Hostel, Room)
  - Gender Preference (chips: Male, Female, Any)
  - City (dropdown select from `majorCities`)
  - Rent Range (min/max number inputs)
  - Room Type (chips: Single, Double, Triple, Dormitory)
  - Furnishing (chips: Fully Furnished, Semi Furnished, Unfurnished)
  - Amenities (multi-select chips)
- **Mobile**: Slide-in drawer from left with backdrop, triggered by "Filters" button
- "Clear all" button resets all filters; filters apply immediately to listings

### 2. Infinite Scroll
- Initial load: 6 listings
- Subsequent loads: 4 listings per batch
- Uses `IntersectionObserver` on a sentinel element at the bottom
- Respects active filters
- Loading spinner at bottom during fetch

### 3. Map Toggle
- Segmented control (`Grid | Map`) in listings page header
- Map view renders all filtered listings as Leaflet markers
- Reuses existing `MapView` component with dynamic import
- Grid view is the default

### 4. Create Listing CTA
- Navbar: "List your property" text link
- Listings page: CTA button in hero section
- Routes to `/listings/create` which renders existing `CreateListingForm`
- New page at `/listings/create/page.tsx`

## State Management
All state lives in the listings page component:
- `filters` object with all filter values
- `page` number for infinite scroll
- `viewMode` — `"grid"` or `"map"`
- Filtered listings derived via `useMemo`

## Data Source
- Uses `getAllListings()` from `lib/listings.ts` (mock + user-created)
- No API calls — fully local for now
