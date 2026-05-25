"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Listing } from "@/lib/types";
import { Heart, MapPin, ShieldCheck } from "lucide-react";
import { formatRent } from "@/lib/utils";
import { getSavedIds, toggleSaved } from "@/lib/saved";

export function ListingCard({ listing }: { listing: Listing }) {
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    setIsSaved(getSavedIds().includes(listing.id));
  }, [listing.id]);

  return (
    <article className="overflow-hidden rounded-[20px] border border-line bg-white shadow-sm">
      <div className="relative aspect-[4/3] bg-surface">
        {listing.images[0] ? (
          <Image
            src={listing.images[0]}
            alt={listing.title}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm font-bold text-secondary/40">
            No image
          </div>
        )}
        <button
          type="button"
          onClick={() => setIsSaved(toggleSaved(listing.id))}
          aria-label={isSaved ? `Remove ${listing.title} from saved` : `Save ${listing.title}`}
          className="absolute right-3 top-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-soft transition hover:scale-105"
        >
          <Heart
            className={`h-5 w-5 ${isSaved ? "fill-red-500 text-red-500" : "text-secondary"}`}
            aria-hidden="true"
          />
        </button>
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase text-primary">{listing.listingType}</p>
            <h3 className="mt-1 font-display text-xl font-bold leading-7 text-secondary">{listing.title}</h3>
          </div>
          <p className="shrink-0 text-right font-display text-xl font-bold text-secondary">{formatRent(listing.rentMonthly)}</p>
        </div>
        <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-secondary/60">
          <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
          {listing.locality}, {listing.city}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="rounded-full bg-surface px-3 py-1 text-xs font-bold text-secondary/70">
            {listing.genderPreference}
          </span>
          {listing.amenities.slice(0, 3).map((amenity) => (
            <span key={amenity} className="rounded-full bg-surface px-3 py-1 text-xs font-bold text-secondary/70">
              {amenity}
            </span>
          ))}
        </div>
        <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
          <p className="inline-flex items-center gap-2 text-sm font-bold text-success">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            {listing.isVerified ? "Verified" : "Reviewing"}
          </p>
          <Link href={`/listings/${listing.id}`} className="text-sm font-bold text-primary">
            View details
          </Link>
        </div>
      </div>
    </article>
  );
}
