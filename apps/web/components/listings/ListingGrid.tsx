import type { Listing } from "@/lib/types";
import { ListingCard } from "./ListingCard";

export function ListingGrid({ listings }: { listings: Listing[] }) {
  if (listings.length === 0) {
    return (
      <div className="rounded-[20px] border border-dashed border-line bg-white p-8 text-center">
        <p className="font-display text-xl font-bold text-secondary">No listings found</p>
        <p className="mt-2 text-secondary/65">Try another city, budget, or room type.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
      {listings.map((listing) => (
        <ListingCard key={listing.id} listing={listing} />
      ))}
    </div>
  );
}
