"use client";

import { sampleListings } from "@/lib/mockData";
import { ListingCard } from "@/components/listings/ListingCard";
import { Heart } from "lucide-react";

const SAVED_IDS_KEY = "nestmate_saved";

export function getSavedIds(): string[] {
  try {
    return JSON.parse(localStorage.getItem(SAVED_IDS_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function toggleSaved(id: string): boolean {
  const ids = getSavedIds();
  const idx = ids.indexOf(id);
  if (idx >= 0) {
    ids.splice(idx, 1);
    localStorage.setItem(SAVED_IDS_KEY, JSON.stringify(ids));
    return false;
  }
  ids.push(id);
  localStorage.setItem(SAVED_IDS_KEY, JSON.stringify(ids));
  return true;
}

export function SavedListingsTab() {
  const savedIds = getSavedIds();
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
