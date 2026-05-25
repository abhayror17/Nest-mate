export default function ListingDetailLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* ─── Image Gallery Skeleton ─── */}
      <section className="mx-auto max-w-5xl">
        <div className="aspect-[16/9] rounded-[20px] bg-surface animate-pulse" />

        {/* Thumbnail strip */}
        <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="w-20 h-16 shrink-0 rounded-xl bg-surface animate-pulse"
            />
          ))}
        </div>
      </section>

      {/* ─── Two-Column Layout ─── */}
      <div className="mt-10 grid gap-8 lg:grid-cols-[2fr_1fr] lg:items-start">
        {/* ── Left Column ── */}
        <div className="space-y-10">
          {/* Section heading */}
          <div className="space-y-3">
            <div className="h-4 w-24 rounded bg-surface animate-pulse" />
            <div className="h-6 w-1/2 rounded bg-surface animate-pulse" />
            <div className="h-4 w-3/4 rounded bg-surface animate-pulse" />
          </div>

          {/* AI Summary card */}
          <div className="rounded-[20px] bg-surface p-6 animate-pulse">
            <div className="flex gap-3 items-start">
              <div className="h-5 w-5 rounded-full bg-line" />
              <div className="flex-1 space-y-3">
                <div className="h-5 w-24 rounded bg-line" />
                <div className="h-4 w-full rounded bg-line" />
                <div className="h-4 w-5/6 rounded bg-line" />
              </div>
            </div>
          </div>

          {/* Details grid */}
          <div>
            <div className="h-6 w-20 rounded bg-surface animate-pulse mb-4" />
            <div className="grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-3">
              {[
                "Type",
                "Gender",
                "Room",
                "Furnishing",
                "Floor",
                "Capacity",
                "Deposit",
                "Views",
              ].map((label) => (
                <div key={label}>
                  <div className="h-3 w-16 rounded bg-surface animate-pulse mb-2" />
                  <div className="h-4 w-24 rounded bg-surface animate-pulse" />
                </div>
              ))}
            </div>
          </div>

          {/* Amenities pills */}
          <div>
            <div className="h-6 w-28 rounded bg-surface animate-pulse mb-4" />
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="h-9 w-[70px] rounded-full bg-surface animate-pulse"
                />
              ))}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <div className="h-6 w-28 rounded bg-surface animate-pulse mb-4" />
            <div className="h-4 w-full rounded bg-surface animate-pulse" />
            <div className="h-4 w-full rounded bg-surface animate-pulse" />
            <div className="h-4 w-2/3 rounded bg-surface animate-pulse" />
          </div>

          {/* Location map placeholder */}
          <div>
            <div className="h-6 w-24 rounded bg-surface animate-pulse mb-4" />
            <div className="h-[300px] rounded-[20px] bg-surface animate-pulse" />
          </div>
        </div>

        {/* ── Right Column – Price Card Skeleton ── */}
        <div className="lg:sticky lg:top-24">
          <div className="rounded-[20px] border border-line bg-white p-6 shadow-soft animate-pulse">
            <div className="h-4 w-12 rounded bg-surface mb-3" />
            <div className="h-8 w-32 rounded bg-surface mb-2" />
            <div className="h-4 w-44 rounded bg-surface mb-4" />
            <div className="flex gap-2 mb-6">
              <div className="h-6 w-20 rounded-full bg-surface" />
              <div className="h-6 w-20 rounded-full bg-surface" />
            </div>
            <div className="h-12 w-full rounded-[12px] bg-surface" />
          </div>
        </div>
      </div>
    </div>
  );
}
