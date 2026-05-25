"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { List, Map as MapIcon, Plus, SlidersHorizontal } from "lucide-react";
import { FilterSidebar } from "@/components/listings/FilterSidebar";
import { ListingCard } from "@/components/listings/ListingCard";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { getAllListings } from "@/lib/listings";
import type { Listing, ListingFilters } from "@/lib/types";

const INITIAL_DISPLAY_COUNT = 6;
const BATCH_SIZE = 4;

const DEFAULT_FILTERS: ListingFilters = {
  listingTypes: [],
  genderPreferences: [],
  city: null,
  minRent: null,
  maxRent: null,
  roomTypes: [],
  furnishing: null,
  amenities: [],
};

const MapView = dynamic(
  () => import("@/components/map/MapView").then((mod) => ({ default: mod.MapView })),
  {
    ssr: false,
    loading: () => (
      <div className="h-[400px] animate-pulse rounded-[20px] bg-surface lg:h-[600px]" />
    ),
  }
);

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-[20px] border border-dashed border-line bg-white px-6 py-16 text-center">
      <p className="font-display text-xl font-bold text-secondary">No listings found</p>
      <p className="mt-2 max-w-md text-secondary/65">
        Try adjusting your filters or expanding your budget range to discover more options.
      </p>
    </div>
  );
}

function filterListings(listings: Listing[], filters: ListingFilters): Listing[] {
  return listings.filter((listing) => {
    if (filters.listingTypes.length > 0 && !filters.listingTypes.includes(listing.listingType)) {
      return false;
    }
    if (filters.genderPreferences.length > 0 && !filters.genderPreferences.includes(listing.genderPreference)) {
      return false;
    }
    if (filters.city && listing.city !== filters.city) {
      return false;
    }
    if (filters.minRent !== null && listing.rentMonthly < filters.minRent) {
      return false;
    }
    if (filters.maxRent !== null && listing.rentMonthly > filters.maxRent) {
      return false;
    }
    if (filters.roomTypes.length > 0 && !filters.roomTypes.includes(listing.roomType)) {
      return false;
    }
    if (filters.furnishing !== null && filters.furnishing.length > 0 && !filters.furnishing.includes(listing.furnishing)) {
      return false;
    }
    if (filters.amenities.length > 0) {
      const hasAll = filters.amenities.every((a) => listing.amenities.includes(a));
      if (!hasAll) return false;
    }
    return true;
  });
}

export default function ListingsPage() {
  const [filters, setFilters] = useState<ListingFilters>(DEFAULT_FILTERS);
  const [displayCount, setDisplayCount] = useState(INITIAL_DISPLAY_COUNT);
  const [viewMode, setViewMode] = useState<"grid" | "map">("grid");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    document.title = "Listings | NestMate";
  }, []);

  const allListings = useMemo(() => getAllListings(), []);

  const filteredListings = useMemo(
    () => filterListings(allListings, filters),
    [allListings, filters]
  );

  const displayedListings = useMemo(
    () => filteredListings.slice(0, displayCount),
    [filteredListings, displayCount]
  );

  const hasMore = displayCount < filteredListings.length;

  const loadMore = useCallback(() => {
    setDisplayCount((prev) => prev + BATCH_SIZE);
  }, []);

  const { sentinelRef } = useInfiniteScroll(loadMore, hasMore, false);

  const handleFilterChange = useCallback((newFilters: ListingFilters) => {
    setFilters(newFilters);
    setDisplayCount(INITIAL_DISPLAY_COUNT);
  }, []);

  const mapMarkers = useMemo(
    () =>
      filteredListings.map((l) => ({
        lat: l.latitude,
        lng: l.longitude,
        popup: `<strong>${l.title}</strong><br/>₹${l.rentMonthly.toLocaleString("en-IN")}/month`,
      })),
    [filteredListings]
  );

  const mapCenter: [number, number] = useMemo(() => {
    if (filteredListings.length === 0) return [12.9716, 77.5946];
    const first = filteredListings[0]!;
    return [first.latitude, first.longitude];
  }, [filteredListings]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.listingTypes.length > 0) count++;
    if (filters.genderPreferences.length > 0) count++;
    if (filters.city) count++;
    if (filters.minRent !== null || filters.maxRent !== null) count++;
    if (filters.roomTypes.length > 0) count++;
    if (filters.furnishing !== null && filters.furnishing.length > 0) count++;
    if (filters.amenities.length > 0) count++;
    return count;
  }, [filters]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* ── Header ── */}
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-primary">Browse</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-secondary">Listings</h1>
          <p className="mt-2 text-secondary/70">
            {filteredListings.length} listing{filteredListings.length !== 1 ? "s" : ""} found
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* Mobile filter toggle */}
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex items-center gap-2 rounded-[12px] border border-line bg-white px-4 py-2.5 text-sm font-bold text-secondary transition hover:bg-surface lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                {activeFilterCount}
              </span>
            )}
          </button>

          {/* Grid / Map toggle */}
          <div className="flex overflow-hidden rounded-[12px] border border-line bg-surface">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-bold transition ${
                viewMode === "grid"
                  ? "bg-white text-secondary shadow-sm"
                  : "text-secondary/60 hover:text-secondary"
              }`}
            >
              <List className="h-4 w-4" />
              <span className="hidden sm:inline">Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("map")}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-bold transition ${
                viewMode === "map"
                  ? "bg-white text-secondary shadow-sm"
                  : "text-secondary/60 hover:text-secondary"
              }`}
            >
              <MapIcon className="h-4 w-4" />
              <span className="hidden sm:inline">Map</span>
            </button>
          </div>

          {/* Create listing CTA */}
          <Link
            href="/listings/create"
            className="inline-flex items-center gap-2 rounded-[12px] bg-primary px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#e85f2d]"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">List your property</span>
          </Link>
        </div>
      </div>

      {/* ── Body: Sidebar + Content ── */}
      <div className="flex gap-8">
        <FilterSidebar
          filters={filters}
          onFilterChange={handleFilterChange}
          isOpen={sidebarOpen}
          onToggle={() => setSidebarOpen(false)}
          totalResults={filteredListings.length}
        />

        {/* Content area */}
        <div className="min-w-0 flex-1">
          {viewMode === "grid" ? (
            <>
              {displayedListings.length > 0 ? (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {displayedListings.map((listing) => (
                    <ListingCard key={listing.id} listing={listing} />
                  ))}
                </div>
              ) : (
                <EmptyState />
              )}

              {/* Infinite scroll sentinel */}
              {hasMore && (
                <div
                  ref={sentinelRef}
                  className="mt-8 flex items-center justify-center py-4"
                >
                  <div className="h-8 w-8 animate-spin rounded-full border-4 border-line border-t-primary" />
                </div>
              )}

              {/* End of results */}
              {!hasMore && displayedListings.length > 0 && (
                <p className="mt-8 text-center text-sm font-semibold text-secondary/50">
                  You&apos;ve reached the end of the listings.
                </p>
              )}
            </>
          ) : (
            /* Map view */
            <div className="overflow-hidden rounded-[20px] border border-line">
              <MapView
                center={mapCenter}
                zoom={11}
                markers={mapMarkers}
                className="h-[400px] lg:h-[600px]"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
