import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ListingDetail } from "@/components/listings/ListingDetail";
import { sampleListings } from "@/lib/mockData";
import type { Listing } from "@/lib/types";

type Props = {
  params: { id: string };
};

export function generateMetadata({ params }: Props): Metadata {
  const listing = sampleListings.find((l: Listing) => l.id === params.id);
  if (!listing) return { title: "Listing Not Found" };
  return {
    title: listing.title,
  };
}

export default function ListingDetailPage({ params }: Props) {
  const listing = sampleListings.find((l: Listing) => l.id === params.id);
  if (!listing) {
    notFound();
  }

  const similarListings = sampleListings
    .filter((l: Listing) => l.city === listing.city && l.id !== listing.id)
    .slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <ListingDetail listing={listing} similarListings={similarListings} />
    </div>
  );
}
