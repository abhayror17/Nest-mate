"use client";

import { useState, useEffect } from "react";
import { Heart } from "lucide-react";
import { getSavedIds, toggleSaved } from "@/lib/saved";

export function SaveButton({ listingId, listingTitle }: { listingId: string; listingTitle: string }) {
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    setIsSaved(getSavedIds().includes(listingId));
  }, [listingId]);

  return (
    <button
      type="button"
      onClick={() => setIsSaved(toggleSaved(listingId))}
      aria-label={isSaved ? `Remove ${listingTitle} from saved` : `Save ${listingTitle}`}
      className="absolute right-3 top-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-soft transition hover:scale-105"
    >
      <Heart
        className={`h-5 w-5 ${isSaved ? "fill-red-500 text-red-500" : "text-secondary"}`}
        aria-hidden="true"
      />
    </button>
  );
}
