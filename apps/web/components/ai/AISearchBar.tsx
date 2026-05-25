"use client";

import { searchSchema } from "@nestmate/validators";
import { ArrowRight, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export function AISearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = searchSchema.pick({ query: true }).safeParse({ query });

    if (!result.success || !query.trim()) {
      setError("Describe the stay you want in a few words.");
      return;
    }

    setError(null);
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-[20px] border border-line bg-white p-2 shadow-soft" noValidate>
      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor="ai-search">
          Search rentals with natural language
        </label>
        <div className="flex min-h-14 flex-1 items-center gap-3 rounded-2xl bg-surface px-4">
          <Sparkles className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <input
            id="ai-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="girls PG near Koramangala under Rs 8000 with food"
            className="min-w-0 flex-1 bg-transparent text-base font-semibold text-secondary outline-none placeholder:text-secondary/45"
            maxLength={200}
          />
        </div>
        <button
          type="submit"
          className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-primary px-6 font-bold text-white transition hover:bg-[#e85f2d]"
        >
          Search
          <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      {error ? <p className="px-3 pt-2 text-sm font-semibold text-red-600">{error}</p> : null}
    </form>
  );
}
