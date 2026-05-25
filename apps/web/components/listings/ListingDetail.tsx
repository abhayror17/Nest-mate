"use client";

import { useState } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { MapPin, Sparkles } from "lucide-react";
import type { Listing } from "@/lib/types";
import { formatRent } from "@/lib/utils";
import { ListingCard } from "./ListingCard";

const MapView = dynamic(
  () => import("@/components/map/MapView").then((mod) => ({ default: mod.MapView })),
  {
    ssr: false,
    loading: () => (
      <div className="rounded-[20px] bg-surface h-[300px] flex items-center justify-center border border-line">
        <p className="text-sm text-secondary/50 font-bold">Loading map…</p>
      </div>
    ),
  }
);

function capitalize(str: string) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function formatFurnishing(value: string) {
  return value
    .split("_")
    .map((word) => capitalize(word))
    .join(" ");
}

export function ListingDetail({
  listing,
  similarListings,
}: {
  listing: Listing;
  similarListings: Listing[];
}) {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  return (
    <>
      {/* ─── Image Gallery ─── */}
      <section className="mx-auto max-w-5xl">
        <div className="overflow-hidden rounded-[20px] bg-surface relative aspect-[16/9]">
          {listing.images[selectedImageIndex] ? (
            <Image
              src={listing.images[selectedImageIndex]}
              alt={listing.title}
              fill
              sizes="(min-width: 1024px) 66vw, 100vw"
              className="object-cover"
              priority
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm font-bold text-secondary/40">
              No image
            </div>
          )}
        </div>

        {listing.images.length > 1 && (
          <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
            {listing.images.map((src, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedImageIndex(idx)}
                className={`shrink-0 overflow-hidden rounded-xl w-20 h-16 relative cursor-pointer ${
                  idx === selectedImageIndex ? "ring-2 ring-primary" : "ring-1 ring-line"
                }`}
              >
                <Image
                  src={src}
                  alt={`${listing.title} thumbnail ${idx + 1}`}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </section>

      {/* ─── Two-Column Layout ─── */}
      <div className="mt-10 grid gap-8 lg:grid-cols-[2fr_1fr] lg:items-start">
        {/* ── Left Column ── */}
        <div className="space-y-10">
          {/* Section heading */}
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-primary">
              {listing.listingType}
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold text-secondary">
              {listing.title}
            </h1>
            <p className="mt-2 flex items-center gap-2 text-secondary/70">
              <MapPin className="h-4 w-4 text-primary" />
              {listing.locality}, {listing.city}, {listing.state}
            </p>
          </div>

          {/* AI Summary */}
          <div className="rounded-[20px] bg-[#FFF5EE] border border-[#FFDCC5] p-6">
            <div className="flex gap-3 items-start">
              <Sparkles className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="font-display text-lg font-bold text-secondary">
                  AI Summary
                </p>
                <p className="mt-2 text-secondary/80 leading-relaxed">
                  {listing.aiSummary}
                </p>
              </div>
            </div>
          </div>

          {/* Full Details */}
          <div>
            <h2 className="font-display text-xl font-bold text-secondary mb-4">
              Details
            </h2>
            <div className="grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-3">
              {[
                { label: "Type", value: capitalize(listing.listingType) },
                { label: "Gender", value: capitalize(listing.genderPreference) },
                { label: "Room", value: capitalize(listing.roomType) },
                {
                  label: "Furnishing",
                  value: formatFurnishing(listing.furnishing),
                },
                {
                  label: "Floor",
                  value: `${listing.floorNumber} of ${listing.totalFloors}`,
                },
                {
                  label: "Capacity",
                  value: `${listing.availableRooms} available / ${listing.totalCapacity} total`,
                },
                {
                  label: "Deposit",
                  value: formatRent(listing.securityDeposit),
                },
                {
                  label: "Views",
                  value: listing.viewsCount.toLocaleString("en-IN"),
                },
              ].map((item) => (
                <div key={item.label}>
                  <p className="text-sm text-secondary/50 uppercase tracking-wider font-bold">
                    {item.label}
                  </p>
                  <p className="mt-1 text-secondary font-semibold">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Amenities */}
          <div>
            <h3 className="font-display text-xl font-bold text-secondary mb-4">
              Amenities
            </h3>
            <div className="flex flex-wrap gap-2">
              {listing.amenities.map((amenity) => (
                <span
                  key={amenity}
                  className="rounded-full bg-surface px-4 py-2 text-sm font-bold text-secondary/70"
                >
                  {amenity}
                </span>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="font-display text-xl font-bold text-secondary mb-4">
              Description
            </h3>
            <p className="text-secondary/80 leading-relaxed">
              {listing.description}
            </p>
          </div>

          {/* Location */}
          <div>
            <h3 className="font-display text-xl font-bold text-secondary mb-4">
              Location
            </h3>
            <p className="flex items-center gap-2 text-secondary/70 mb-4">
              <MapPin className="h-4 w-4 text-primary" />
              {listing.locality}, {listing.city}, {listing.state}
            </p>
            <MapView
              center={[listing.latitude, listing.longitude]}
              markers={[{ lat: listing.latitude, lng: listing.longitude, popup: listing.title }]}
            />
          </div>

          {/* Similar Listings */}
          {similarListings.length > 0 && (
            <div>
              <h3 className="font-display text-xl font-bold text-secondary mb-4">
                Similar Listings in {listing.city}
              </h3>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {similarListings.map((item) => (
                  <ListingCard key={item.id} listing={item} />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── Right Column – Price Card ── */}
        <div className="lg:sticky lg:top-24">
          <div className="rounded-[20px] border border-line bg-white p-6 shadow-soft">
            <p className="text-sm text-secondary/50 uppercase font-bold tracking-wider">
              Rent
            </p>
            <p className="font-display text-3xl font-bold text-secondary mt-1">
              {formatRent(listing.rentMonthly)}
              <span className="text-base font-normal text-secondary/50">
                /month
              </span>
            </p>
            {listing.securityDeposit > 0 && (
              <p className="mt-1 text-sm text-secondary/60">
                Security deposit: {formatRent(listing.securityDeposit)}
              </p>
            )}

            <div className="mt-4 flex gap-2">
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  listing.isVerified
                    ? "bg-[#E8F5E9] text-success"
                    : "bg-surface text-secondary/50"
                }`}
              >
                {listing.isVerified ? "Verified" : "Unverified"}
              </span>
              {listing.isFeatured && (
                <span className="rounded-full bg-[#FFF3E0] px-3 py-1 text-xs font-bold text-primary">
                  Featured
                </span>
              )}
            </div>

            <button
              type="button"
              className="mt-6 w-full rounded-[12px] bg-primary px-6 py-3 font-bold text-white hover:bg-primary/90 transition-colors"
            >
              Contact Owner
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
