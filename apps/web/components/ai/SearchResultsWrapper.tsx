"use client";

import { useEffect, useState } from "react";
import { useAISearch } from "@/hooks/useAISearch";
import { AIIntentChips } from "@/components/ai/AIIntentChips";
import { AISearchResults } from "@/components/ai/AISearchResults";
import dynamic from "next/dynamic";

const MapView = dynamic(
  () => import("@/components/map/MapView").then((mod) => mod.MapView),
  { ssr: false, loading: () => <div className="h-[300px] animate-pulse rounded-[20px] bg-surface" /> },
);

type SearchResultsWrapperProps = {
  initialQuery: string;
};

export default function SearchResultsWrapper({ initialQuery }: SearchResultsWrapperProps) {
  const { search, result, isLoading, error } = useAISearch();
  const [showMap, setShowMap] = useState(false);

  useEffect(() => {
    if (initialQuery) {
      search(initialQuery);
    }
  }, [initialQuery, search]);

  if (isLoading) {
    return (
      <div className="my-7 space-y-6">
        <div className="h-16 w-full animate-pulse rounded-[20px] bg-surface" />
        <div className="h-5 w-40 animate-pulse rounded bg-surface" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-72 animate-pulse rounded-[20px] bg-surface" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="my-7 rounded-[20px] border border-red-200 bg-red-50 p-6 text-center">
        <p className="font-bold text-red-700">Search failed</p>
        <p className="mt-2 text-sm text-red-600">{error.message}</p>
      </div>
    );
  }

  if (!result) return null;

  return (
    <div className="my-7 space-y-6">
      {/* Show the original query */}
      <div className="rounded-[20px] border border-line bg-white p-5">
        <p className="text-sm font-bold text-secondary/60">Your search</p>
        <p className="mt-1 font-display text-xl font-bold text-secondary">{result.query}</p>
      </div>

      {/* Parsed intent chips */}
      <AIIntentChips intent={result.parsedIntent} />

      {/* Map toggle button + map */}
      <button
        onClick={() => setShowMap(!showMap)}
        className="w-full rounded-[20px] border border-line bg-white px-5 py-3 text-center text-sm font-bold text-primary hover:bg-surface/50 hover:text-primary/80 transition-colors"
      >
        {showMap ? "Hide map" : "Show results on map"}
      </button>
      {showMap && (
        <div className="overflow-hidden rounded-[20px] border border-line">
          <MapView
            center={
              (() => {
                const first = result.listings[0];
                return first ? [first.latitude, first.longitude] : [12.9716, 77.5946];
              })()
            }
            zoom={12}
            markers={result.listings.map((l) => ({
              lat: l.latitude,
              lng: l.longitude,
              popup: `<strong>${l.title}</strong><br/>\u20B9${l.rentMonthly.toLocaleString("en-IN")}/month`,
            }))}
          />
        </div>
      )}

      {/* AI results */}
      <AISearchResults result={result} />
    </div>
  );
}
