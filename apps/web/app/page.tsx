import Image from "next/image";
import { AISearchBar } from "@/components/ai/AISearchBar";
import { ListingGrid } from "@/components/listings/ListingGrid";
import { CitySelector } from "@/components/location/CitySelector";
import { sampleListings, majorCities, testimonials } from "@/lib/mockData";
import { ArrowRight, BadgeCheck, MapPin, MessageSquareText, Search } from "lucide-react";

const steps = [
  {
    title: "Describe what you need",
    description: "Search naturally by rent, locality, gender preference, food, WiFi, and commute.",
    icon: Search,
  },
  {
    title: "Compare verified options",
    description: "Scan standardized cards with rent, amenities, room type, and availability.",
    icon: BadgeCheck,
  },
  {
    title: "Shortlist near your route",
    description: "Use city and locality context now, with map distance filters coming next.",
    icon: MapPin,
  },
];

export default function HomePage() {
  return (
    <div className="bg-surface">
      <section className="border-b border-line bg-white">
        <div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
          <div className="max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold text-secondary">
              <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
              Showing PGs in Bangalore
            </div>
            <h1 className="font-display text-4xl font-bold leading-tight text-secondary sm:text-5xl lg:text-6xl">
              NestMate
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-secondary/75">
              Your home, away from home. Find bachelor-friendly PGs, hostels, and flats near your college or office with search that understands intent.
            </p>
            <div className="mt-8">
              <AISearchBar />
            </div>
            <div className="mt-6 flex flex-wrap gap-3 text-sm font-semibold text-secondary/70">
              <span>Popular:</span>
              <span>girls PG under Rs 8000</span>
              <span>near Hinjewadi with food</span>
              <span>single room in Koramangala</span>
            </div>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-[20px] border border-line bg-secondary shadow-soft">
              <div className="grid grid-cols-2 gap-2 p-2">
                {sampleListings.slice(0, 4).map((listing) => (
                  <div key={listing.id} className="bg-white p-3">
                    <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-surface">
                      <Image src={listing.images[0] ?? ""} alt={listing.title} fill className="object-cover" sizes="(max-width: 640px) 50vw, 25vw" />
                    </div>
                    <p className="mt-3 line-clamp-1 text-sm font-bold text-secondary">{listing.title}</p>
                    <p className="text-xs text-secondary/65">{listing.locality}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-primary">Choose a city</p>
            <h2 className="mt-2 font-display text-3xl font-bold text-secondary">Start with your new base</h2>
          </div>
          <a href="/listings" className="inline-flex min-h-11 items-center gap-2 font-bold text-primary">
            Browse listings <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
        <CitySelector cities={majorCities} />
      </section>

      <section className="border-y border-line bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-4 md:grid-cols-3">
            {steps.map((step) => (
              <article key={step.title} className="rounded-[20px] border border-line bg-surface p-6">
                <step.icon className="h-7 w-7 text-primary" aria-hidden="true" />
                <h3 className="mt-5 font-display text-xl font-bold text-secondary">{step.title}</h3>
                <p className="mt-3 leading-7 text-secondary/70">{step.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-primary">Featured homes</p>
            <h2 className="mt-2 font-display text-3xl font-bold text-secondary">Ready-to-shortlist stays</h2>
          </div>
          <p className="max-w-xl text-secondary/70">
            Mock listings are used while the final database layer is deferred to the last integration phase.
          </p>
        </div>
        <ListingGrid listings={sampleListings} />
      </section>

      <section className="border-t border-line bg-secondary text-white">
        <div className="mx-auto grid max-w-7xl gap-5 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
          {testimonials.map((testimonial) => (
            <article key={testimonial.name} className="rounded-[20px] border border-white/10 bg-white/5 p-6">
              <MessageSquareText className="h-6 w-6 text-primary" aria-hidden="true" />
              <p className="mt-4 leading-7 text-white/80">{testimonial.quote}</p>
              <p className="mt-5 font-bold">{testimonial.name}</p>
              <p className="text-sm text-white/60">{testimonial.context}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
