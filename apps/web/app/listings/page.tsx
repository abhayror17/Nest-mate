import { ListingGrid } from "@/components/listings/ListingGrid";
import { sampleListings } from "@/lib/mockData";

export const metadata = {
  title: "Listings",
};

export default function ListingsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-7">
        <p className="text-sm font-bold uppercase tracking-wide text-primary">Browse</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-secondary">Listings</h1>
        <p className="mt-3 max-w-2xl text-secondary/70">
          Filter sidebar, infinite scroll, and map toggle are the next frontend feature after the landing page pass.
        </p>
      </div>
      <ListingGrid listings={sampleListings} />
    </div>
  );
}
