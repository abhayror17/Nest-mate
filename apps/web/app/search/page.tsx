import { AISearchBar } from "@/components/ai/AISearchBar";
import { ListingGrid } from "@/components/listings/ListingGrid";
import { sampleListings } from "@/lib/mockData";

export const metadata = {
  title: "AI Search",
};

export default function SearchPage({ searchParams }: { searchParams: { q?: string } }) {
  const query = searchParams.q?.trim();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-3xl">
        <p className="text-sm font-bold uppercase tracking-wide text-primary">AI Search</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-secondary">Find stays with intent</h1>
        <p className="mt-3 text-secondary/70">
          The parsed-intent chips and AI endpoint integration will be added in the frontend AI phase.
        </p>
      </div>
      <AISearchBar />
      {query ? (
        <div className="my-7 rounded-[20px] border border-line bg-white p-5">
          <p className="text-sm font-bold text-secondary/60">Current search</p>
          <p className="mt-1 font-display text-xl font-bold text-secondary">{query}</p>
        </div>
      ) : null}
      <ListingGrid listings={sampleListings} />
    </div>
  );
}
