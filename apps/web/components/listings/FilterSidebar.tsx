"use client";

import type { ListingFilters } from "@/lib/types";
import { majorCities } from "@/lib/mockData";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { X, SlidersHorizontal, RotateCcw } from "lucide-react";

const LISTING_TYPE_OPTIONS = [
  { value: "pg" as const, label: "PG" },
  { value: "flat" as const, label: "Flat" },
  { value: "hostel" as const, label: "Hostel" },
  { value: "room" as const, label: "Room" },
];

const GENDER_OPTIONS = [
  { value: "male" as const, label: "Male" },
  { value: "female" as const, label: "Female" },
  { value: "any" as const, label: "Anyone" },
];

const ROOM_TYPE_OPTIONS = [
  { value: "single" as const, label: "Single" },
  { value: "double" as const, label: "Double" },
  { value: "triple" as const, label: "Triple" },
  { value: "dormitory" as const, label: "Dormitory" },
];

type FurnishingValue = "fully_furnished" | "semi_furnished" | "unfurnished";

const FURNISHING_OPTIONS: { value: FurnishingValue; label: string }[] = [
  { value: "fully_furnished", label: "Fully Furnished" },
  { value: "semi_furnished", label: "Semi Furnished" },
  { value: "unfurnished", label: "Unfurnished" },
];

const AMENITY_OPTIONS = ["WiFi", "AC", "Meals", "Parking", "Gym", "Laundry", "Power backup", "Security"];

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

type FilterSidebarProps = {
  filters: ListingFilters;
  onFilterChange: (filters: ListingFilters) => void;
  isOpen: boolean;
  onToggle: () => void;
  totalResults: number;
};

function ChipGroup<T extends string>({
  options,
  selected,
  onChange,
}: {
  options: readonly { value: T; label: string }[];
  selected: T[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const isActive = selected.includes(opt.value);
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm font-bold transition",
              isActive
                ? "border-primary bg-primary/10 text-primary"
                : "border-line bg-surface text-secondary/70 hover:border-primary/30",
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function SectionHeader({ children }: { children: React.ReactNode }) {
  return <h3 className="font-display text-sm font-bold text-secondary">{children}</h3>;
}

export function FilterSidebar({
  filters,
  onFilterChange,
  isOpen,
  onToggle,
  totalResults,
}: FilterSidebarProps) {
  const activeCount = countActiveFilters(filters);

  function toggleListingType(value: ListingFilters["listingTypes"][number]) {
    onFilterChange({
      ...filters,
      listingTypes: filters.listingTypes.includes(value)
        ? filters.listingTypes.filter((t) => t !== value)
        : [...filters.listingTypes, value],
    });
  }

  function toggleGender(value: ListingFilters["genderPreferences"][number]) {
    onFilterChange({
      ...filters,
      genderPreferences: filters.genderPreferences.includes(value)
        ? filters.genderPreferences.filter((g) => g !== value)
        : [...filters.genderPreferences, value],
    });
  }

  function toggleRoomType(value: ListingFilters["roomTypes"][number]) {
    onFilterChange({
      ...filters,
      roomTypes: filters.roomTypes.includes(value)
        ? filters.roomTypes.filter((r) => r !== value)
        : [...filters.roomTypes, value],
    });
  }

  function toggleFurnishing(value: FurnishingValue) {
    const current = filters.furnishing ?? [];
    const next = current.includes(value)
      ? current.filter((f) => f !== value)
      : [...current, value];
    onFilterChange({ ...filters, furnishing: next.length > 0 ? next : null });
  }

  function toggleAmenity(value: string) {
    onFilterChange({
      ...filters,
      amenities: filters.amenities.includes(value)
        ? filters.amenities.filter((a) => a !== value)
        : [...filters.amenities, value],
    });
  }

  function clearAll() {
    onFilterChange(DEFAULT_FILTERS);
  }

  const sidebarContent = (
    <>
      <div className="flex items-center justify-between px-6 pt-6 pb-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-5 w-5 text-secondary" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-secondary">Filters</h2>
          {activeCount > 0 && (
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1.5 text-xs font-bold text-white">
              {activeCount}
            </span>
          )}
        </div>
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto px-6 pb-6">
        {/* Listing Type */}
        <section className="space-y-3">
          <SectionHeader>Listing Type</SectionHeader>
          <ChipGroup
            options={LISTING_TYPE_OPTIONS}
            selected={filters.listingTypes}
            onChange={toggleListingType}
          />
        </section>

        {/* Gender Preference */}
        <section className="space-y-3">
          <SectionHeader>Gender Preference</SectionHeader>
          <ChipGroup
            options={GENDER_OPTIONS}
            selected={filters.genderPreferences}
            onChange={toggleGender}
          />
        </section>

        {/* City */}
        <section className="space-y-3">
          <SectionHeader>City</SectionHeader>
          <select
            value={filters.city ?? ""}
            onChange={(e) =>
              onFilterChange({ ...filters, city: e.target.value || null })
            }
            className="block w-full rounded-2xl border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-secondary outline-none transition focus:border-primary/50"
          >
            <option value="">All Cities</option>
            {majorCities.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </section>

        {/* Rent Range */}
        <section className="space-y-3">
          <SectionHeader>Rent Range</SectionHeader>
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-secondary/50">
                ₹
              </span>
              <input
                type="number"
                placeholder="Min"
                value={filters.minRent ?? ""}
                onChange={(e) =>
                  onFilterChange({
                    ...filters,
                    minRent: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="block w-full rounded-2xl border border-line bg-surface py-2.5 pl-7 pr-3 text-sm font-semibold text-secondary outline-none transition placeholder:text-secondary/40 focus:border-primary/50"
                min={0}
              />
            </div>
            <span className="shrink-0 text-sm font-bold text-secondary/40">—</span>
            <div className="relative flex-1">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-secondary/50">
                ₹
              </span>
              <input
                type="number"
                placeholder="Max"
                value={filters.maxRent ?? ""}
                onChange={(e) =>
                  onFilterChange({
                    ...filters,
                    maxRent: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="block w-full rounded-2xl border border-line bg-surface py-2.5 pl-7 pr-3 text-sm font-semibold text-secondary outline-none transition placeholder:text-secondary/40 focus:border-primary/50"
                min={0}
              />
            </div>
          </div>
        </section>

        {/* Room Type */}
        <section className="space-y-3">
          <SectionHeader>Room Type</SectionHeader>
          <ChipGroup
            options={ROOM_TYPE_OPTIONS}
            selected={filters.roomTypes}
            onChange={toggleRoomType}
          />
        </section>

        {/* Furnishing */}
        <section className="space-y-3">
          <SectionHeader>Furnishing</SectionHeader>
          <ChipGroup
            options={FURNISHING_OPTIONS}
            selected={filters.furnishing ?? []}
            onChange={toggleFurnishing}
          />
        </section>

        {/* Amenities */}
        <section className="space-y-3">
          <SectionHeader>Amenities</SectionHeader>
          <div className="flex flex-wrap gap-2">
            {AMENITY_OPTIONS.map((amenity) => {
              const isActive = filters.amenities.includes(amenity);
              return (
                <button
                  key={amenity}
                  type="button"
                  onClick={() => toggleAmenity(amenity)}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-sm font-bold transition",
                    isActive
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-line bg-surface text-secondary/70 hover:border-primary/30",
                  )}
                >
                  {amenity}
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-line px-6 py-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={clearAll}
            className={cn(
              "inline-flex items-center gap-1.5 text-sm font-bold transition",
              activeCount > 0
                ? "text-primary hover:text-[#e85f2d]"
                : "text-secondary/30",
            )}
            disabled={activeCount === 0}
          >
            <RotateCcw className="h-4 w-4" />
            Clear all
          </button>
          <p className="text-sm font-bold text-secondary">
            <span className="text-primary">{totalResults}</span> result{totalResults !== 1 ? "s" : ""}
          </p>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-[260px] shrink-0 flex-col overflow-hidden rounded-[20px] border border-line bg-white shadow-sm lg:sticky lg:top-24 lg:self-start lg:flex">
        {sidebarContent}
      </aside>

      {/* Mobile drawer toggle button */}
      <button
        type="button"
        onClick={onToggle}
        className="fixed bottom-6 left-6 z-40 inline-flex items-center gap-2 rounded-full bg-secondary px-5 py-3 font-bold text-white shadow-soft transition hover:bg-accent lg:hidden"
        aria-label="Toggle filters"
      >
        <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
        Filters
        {activeCount > 0 && (
          <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1.5 text-xs font-bold text-white">
            {activeCount}
          </span>
        )}
      </button>

      {/* Mobile drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-50 bg-black/40 lg:hidden"
              onClick={onToggle}
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 300 }}
              className="fixed inset-y-0 left-0 z-50 flex w-[300px] max-w-[85vw] flex-col bg-white shadow-soft lg:hidden"
            >
              <div className="flex items-center justify-between px-6 pt-6 pb-4">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-5 w-5 text-secondary" aria-hidden="true" />
                  <h2 className="font-display text-lg font-bold text-secondary">Filters</h2>
                  {activeCount > 0 && (
                    <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1.5 text-xs font-bold text-white">
                      {activeCount}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onToggle}
                  className="rounded-full p-1.5 text-secondary/60 transition hover:bg-surface hover:text-secondary"
                  aria-label="Close filters"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 space-y-6 overflow-y-auto px-6 pb-6">
                {/* Listing Type */}
                <section className="space-y-3">
                  <SectionHeader>Listing Type</SectionHeader>
                  <ChipGroup
                    options={LISTING_TYPE_OPTIONS}
                    selected={filters.listingTypes}
                    onChange={toggleListingType}
                  />
                </section>

                {/* Gender Preference */}
                <section className="space-y-3">
                  <SectionHeader>Gender Preference</SectionHeader>
                  <ChipGroup
                    options={GENDER_OPTIONS}
                    selected={filters.genderPreferences}
                    onChange={toggleGender}
                  />
                </section>

                {/* City */}
                <section className="space-y-3">
                  <SectionHeader>City</SectionHeader>
                  <select
                    value={filters.city ?? ""}
                    onChange={(e) =>
                      onFilterChange({ ...filters, city: e.target.value || null })
                    }
                    className="block w-full rounded-2xl border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-secondary outline-none transition focus:border-primary/50"
                  >
                    <option value="">All Cities</option>
                    {majorCities.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </section>

                {/* Rent Range */}
                <section className="space-y-3">
                  <SectionHeader>Rent Range</SectionHeader>
                  <div className="flex items-center gap-3">
                    <div className="relative flex-1">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-secondary/50">
                        ₹
                      </span>
                      <input
                        type="number"
                        placeholder="Min"
                        value={filters.minRent ?? ""}
                        onChange={(e) =>
                          onFilterChange({
                            ...filters,
                            minRent: e.target.value ? Number(e.target.value) : null,
                          })
                        }
                        className="block w-full rounded-2xl border border-line bg-surface py-2.5 pl-7 pr-3 text-sm font-semibold text-secondary outline-none transition placeholder:text-secondary/40 focus:border-primary/50"
                        min={0}
                      />
                    </div>
                    <span className="shrink-0 text-sm font-bold text-secondary/40">—</span>
                    <div className="relative flex-1">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-secondary/50">
                        ₹
                      </span>
                      <input
                        type="number"
                        placeholder="Max"
                        value={filters.maxRent ?? ""}
                        onChange={(e) =>
                          onFilterChange({
                            ...filters,
                            maxRent: e.target.value ? Number(e.target.value) : null,
                          })
                        }
                        className="block w-full rounded-2xl border border-line bg-surface py-2.5 pl-7 pr-3 text-sm font-semibold text-secondary outline-none transition placeholder:text-secondary/40 focus:border-primary/50"
                        min={0}
                      />
                    </div>
                  </div>
                </section>

                {/* Room Type */}
                <section className="space-y-3">
                  <SectionHeader>Room Type</SectionHeader>
                  <ChipGroup
                    options={ROOM_TYPE_OPTIONS}
                    selected={filters.roomTypes}
                    onChange={toggleRoomType}
                  />
                </section>

                {/* Furnishing */}
                <section className="space-y-3">
                  <SectionHeader>Furnishing</SectionHeader>
                  <ChipGroup
                    options={FURNISHING_OPTIONS}
                    selected={filters.furnishing ?? []}
                    onChange={toggleFurnishing}
                  />
                </section>

                {/* Amenities */}
                <section className="space-y-3">
                  <SectionHeader>Amenities</SectionHeader>
                  <div className="flex flex-wrap gap-2">
                    {AMENITY_OPTIONS.map((amenity) => {
                      const isActive = filters.amenities.includes(amenity);
                      return (
                        <button
                          key={amenity}
                          type="button"
                          onClick={() => toggleAmenity(amenity)}
                          className={cn(
                            "rounded-full border px-3.5 py-1.5 text-sm font-bold transition",
                            isActive
                              ? "border-primary bg-primary/10 text-primary"
                              : "border-line bg-surface text-secondary/70 hover:border-primary/30",
                          )}
                        >
                          {amenity}
                        </button>
                      );
                    })}
                  </div>
                </section>
              </div>

              {/* Bottom bar */}
              <div className="border-t border-line px-6 py-4">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      clearAll();
                      onToggle();
                    }}
                    className={cn(
                      "inline-flex items-center gap-1.5 text-sm font-bold transition",
                      activeCount > 0
                        ? "text-primary hover:text-[#e85f2d]"
                        : "text-secondary/30",
                    )}
                    disabled={activeCount === 0}
                  >
                    <RotateCcw className="h-4 w-4" />
                    Clear all
                  </button>
                  <p className="text-sm font-bold text-secondary">
                    <span className="text-primary">{totalResults}</span> result{totalResults !== 1 ? "s" : ""}
                  </p>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

function countActiveFilters(filters: ListingFilters): number {
  let count = 0;
  if (filters.listingTypes.length > 0) count += 1;
  if (filters.genderPreferences.length > 0) count += 1;
  if (filters.city !== null) count += 1;
  if (filters.minRent !== null) count += 1;
  if (filters.maxRent !== null) count += 1;
  if (filters.roomTypes.length > 0) count += 1;
  if (filters.furnishing !== null && filters.furnishing.length > 0) count += 1;
  if (filters.amenities.length > 0) count += 1;
  return count;
}
