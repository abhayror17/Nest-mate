"use client";

import { useMemo } from "react";
import type { Listing } from "@/lib/types";
import { getListingById } from "@/lib/listings";
import { sampleListings } from "@/lib/mockData";
import { ListingDetail } from "@/components/listings/ListingDetail";

type Props =
  | { listing: Listing; similarListings: Listing[] }
  | { listingId: string };

export function ListingDetailPageClient(props: Props) {
  const resolved = useMemo(() => {
    if ("listing" in props) {
      return { listing: props.listing, similarListings: props.similarListings };
    }
    const listing = getListingById(props.listingId);
    if (!listing) return null;
    const similarListings = sampleListings
      .filter((l) => l.city === listing.city && l.id !== listing.id)
      .slice(0, 3);
    return { listing, similarListings };
  }, [props]);

  if (!resolved) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center">
        <p className="font-display text-2xl font-bold text-secondary">Listing not found</p>
        <p className="mt-2 text-secondary/65">This listing may have been removed or doesn&apos;t exist.</p>
      </div>
    );
  }

  return (
    <ListingDetail listing={resolved.listing} similarListings={resolved.similarListings} />
  );
}
