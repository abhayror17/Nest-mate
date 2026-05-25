import Link from "next/link";
import type { City } from "@/lib/types";
import { MapPin } from "lucide-react";

export function CitySelector({ cities }: { cities: City[] }) {
  return (
    <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {cities.map((city) => (
        <Link
          key={city.slug}
          href={`/city/${city.slug}`}
          className="group min-h-28 rounded-[20px] border border-line bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-soft"
        >
          <MapPin className="h-5 w-5 text-primary" aria-hidden="true" />
          <p className="mt-4 font-display text-lg font-bold text-secondary">{city.name}</p>
          <p className="mt-1 text-sm font-semibold text-secondary/55">{city.state}</p>
          <p className="mt-3 text-sm font-bold text-primary">{city.listingCount} stays</p>
        </Link>
      ))}
    </div>
  );
}
