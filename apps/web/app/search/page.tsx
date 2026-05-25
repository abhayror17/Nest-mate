import { AISearchBar } from "@/components/ai/AISearchBar";
import dynamic from "next/dynamic";

export const metadata = {
  title: "AI Search",
};

const SearchResults = dynamic(
  () => import("@/components/ai/SearchResultsWrapper"),
  { ssr: false, loading: () => <SearchSkeleton /> },
);

function SearchSkeleton() {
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

export default function SearchPage({ searchParams }: { searchParams: { q?: string } }) {
  const query = searchParams.q?.trim() ?? null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-3xl">
        <p className="text-sm font-bold uppercase tracking-wide text-primary">AI Search</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-secondary">Find stays with intent</h1>
        <p className="mt-3 text-secondary/70">
          Describe your ideal stay in natural language &mdash; we&apos;ll parse your intent and find the best matches.
        </p>
      </div>

      <AISearchBar />

      {query ? <SearchResults initialQuery={query} /> : null}
    </div>
  );
}