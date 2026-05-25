"use client";

import { useMutation } from "@tanstack/react-query";
import type { AIIntent } from "@nestmate/ai";
import type { Listing } from "@/lib/types";

export type AISearchResult = {
  query: string;
  parsedIntent: AIIntent;
  aiExplanation: string;
  listings: Listing[];
};

async function fetchSearch(query: string): Promise<AISearchResult> {
  const res = await fetch("/api/ai/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.error ?? `Search failed (${res.status})`);
  }

  return res.json();
}

export function useAISearch() {
  const mutation = useMutation<AISearchResult, Error, string>({
    mutationFn: fetchSearch,
  });

  return {
    search: mutation.mutate,
    searchAsync: mutation.mutateAsync,
    result: mutation.data,
    isLoading: mutation.isPending,
    error: mutation.error,
    reset: mutation.reset,
  };
}
