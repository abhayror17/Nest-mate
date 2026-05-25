import { ListingGrid } from "@/components/listings/ListingGrid";
import { sampleListings, majorCities } from "@/lib/mockData";
import type { Listing } from "@/lib/types";
import { notFound } from "next/navigation";

export const revalidate = 3600;

export function generateStaticParams() {
  return majorCities.map((city) => ({ slug: city.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const city = majorCities.find((item) => item.slug === params.slug);

  return {
    title: city ? `${city.name} rentals` : "City rentals",
  };
}

export default function CityPage({ params }: { params: { slug: string } }) {
  const city = majorCities.find((item) => item.slug === params.slug);

  if (!city) {
    notFound();
  }

  const listings = sampleListings.filter((listing: Listing) => listing.city === city.name);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <p className="text-sm font-bold uppercase tracking-wide text-primary">{city.state}</p>
      <h1 className="mt-2 font-display text-3xl font-bold text-secondary">PGs and flats in {city.name}</h1>
      <p className="mt-3 max-w-2xl text-secondary/70">
        Static city pages are wired for ISR and will switch from mock data to database-backed listings in the final integration phase.
      </p>
      <div className="mt-8">
        <ListingGrid listings={listings} />
      </div>
    </div>
  );
}
