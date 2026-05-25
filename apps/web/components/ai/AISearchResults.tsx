"use client";

import { Sparkles } from "lucide-react";
import { ListingGrid } from "@/components/listings/ListingGrid";
import type { AISearchResult } from "@/hooks/useAISearch";

type AISearchResultsProps = {
  result: AISearchResult;
};

export function AISearchResults({ result }: AISearchResultsProps) {
  return (
    <div className="space-y-6">
      {/* AI Explanation banner */}
      {result.aiExplanation ? (
        <div className="flex items-start gap-3 rounded-[20px] border border-primary/20 bg-primary/5 p-5">
          <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <p className="text-base font-semibold text-secondary">{result.aiExplanation}</p>
        </div>
      ) : null}

      {/* Result count */}
      <p className="text-sm font-bold text-secondary/60">
        {result.listings.length} result{result.listings.length !== 1 ? "s" : ""} found
      </p>

      {/* Listings grid */}
      <ListingGrid listings={result.listings} />
    </div>
  );
}
