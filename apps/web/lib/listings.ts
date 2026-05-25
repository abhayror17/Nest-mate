import type { Listing } from "./types";
import { sampleListings } from "./mockData";

const MY_LISTINGS_KEY = "nestmate_my_listings";

export function getMyListings(): Listing[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(MY_LISTINGS_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function getAllListings(): Listing[] {
  return [...sampleListings, ...getMyListings()];
}

export function getListingById(id: string): Listing | undefined {
  const fromSample = sampleListings.find((l) => l.id === id);
  if (fromSample) return fromSample;
  return getMyListings().find((l) => l.id === id);
}
