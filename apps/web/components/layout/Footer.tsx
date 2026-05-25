import Link from "next/link";
import { majorCities } from "@/lib/mockData";

export function Footer() {
  return (
    <footer className="border-t border-line bg-white pb-20 md:pb-0">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.2fr_1fr] lg:px-8">
        <div>
          <p className="font-display text-2xl font-bold text-secondary">NestMate</p>
          <p className="mt-3 max-w-md leading-7 text-secondary/65">
            Geo-aware rental discovery for students and working professionals moving across Indian cities.
          </p>
        </div>
        <div>
          <p className="font-bold text-secondary">Cities</p>
          <div className="mt-4 flex flex-wrap gap-3">
            {majorCities.map((city) => (
              <Link key={city.slug} href={`/city/${city.slug}`} className="rounded-full border border-line px-4 py-2 text-sm font-semibold text-secondary/70">
                {city.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
