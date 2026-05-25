"use client";

import { useState, useEffect, useCallback } from "react";
import { sampleListings } from "@/lib/mockData";
import { ListingCard } from "@/components/listings/ListingCard";
import { Heart } from "lucide-react";
import { getSavedIds, SAVED_CHANGED_EVENT } from "@/lib/saved";

export function SavedListingsTab() {
  const [savedIds, setSavedIds] = useState<string[]>([]);

  const refresh = useCallback(() => setSavedIds(getSavedIds()), []);

  useEffect(() => {
    refresh();
    window.addEventListener(SAVED_CHANGED_EVENT, refresh);
    return () => window.removeEventListener(SAVED_CHANGED_EVENT, refresh);
  }, [refresh]);

  const saved = sampleListings.filter((l) => savedIds.includes(l.id));

  if (saved.length === 0) {
    return (
      <div className="rounded-[20px] border border-dashed border-line bg-white p-8 text-center">
        <Heart className="mx-auto h-10 w-10 text-primary/40" aria-hidden="true" />
        <p className="mt-3 font-display text-xl font-bold text-secondary">No saved listings yet</p>
        <p className="mt-2 text-secondary/65">Tap the heart icon on any listing to save it here.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
      {saved.map((listing) => (
        <ListingCard key={listing.id} listing={listing} />
      ))}
    </div>
  );
}
