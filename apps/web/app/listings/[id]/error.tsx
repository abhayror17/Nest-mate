"use client";

export default function ListingDetailError({
  error: _error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-20 text-center sm:px-6 lg:px-8">
      <div className="mx-auto max-w-md">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
          <span className="text-2xl">⚠︎</span>
        </div>
        <h2 className="mt-6 font-display text-2xl font-bold text-secondary">
          Something went wrong
        </h2>
        <p className="mt-2 text-secondary/60">
          We couldn&apos;t load this listing. Please try again.
        </p>
        <button
          onClick={reset}
          className="mt-6 inline-flex items-center rounded-[12px] bg-primary px-6 py-3 font-bold text-white hover:bg-primary/90 transition-colors"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}
