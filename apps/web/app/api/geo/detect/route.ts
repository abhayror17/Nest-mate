import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, getClientKey } from "@/lib/rateLimit";

type GeoResult = {
  city: string;
  locality: string | null;
  lat: number;
  lng: number;
};

type NominatimAddress = {
  city?: string;
  town?: string;
  village?: string;
  county?: string;
  state?: string;
  suburb?: string;
  neighbourhood?: string;
};

type NominatimResponse = {
  address?: NominatimAddress;
};

type IpWhoResponse = {
  success?: boolean;
  city?: string;
  latitude?: number;
  longitude?: number;
};

const DEFAULT_GEO: GeoResult = {
  city: "Bangalore",
  locality: null,
  lat: 12.9716,
  lng: 77.5946,
};

const JSON_HEADERS = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": process.env.NEXT_PUBLIC_APP_URL ?? "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function appUserAgent(): string {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  return `NestMate/1.0 (${appUrl})`;
}

function validCoordinate(value: unknown, min: number, max: number): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= min && value <= max;
}

async function reverseGeocode(lat: number, lng: number): Promise<GeoResult> {
  const url = new URL("https://nominatim.openstreetmap.org/reverse");
  url.searchParams.set("lat", String(lat));
  url.searchParams.set("lon", String(lng));
  url.searchParams.set("format", "json");
  url.searchParams.set("addressdetails", "1");

  const response = await fetch(url, {
    headers: {
      "User-Agent": appUserAgent(),
      Referer: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
    },
  });

  if (!response.ok) throw new Error("Reverse geocode failed");

  const data = (await response.json()) as NominatimResponse;
  const address = data.address ?? {};
  const city =
    address.city ?? address.town ?? address.village ?? address.county ?? address.state ?? "Unknown";

  return {
    city,
    locality: address.suburb ?? address.neighbourhood ?? null,
    lat,
    lng,
  };
}

async function ipFallback(): Promise<GeoResult> {
  const response = await fetch("https://api.ipwho.org/me", {
    headers: {
      Accept: "application/json",
      "User-Agent": appUserAgent(),
    },
  });

  if (!response.ok) throw new Error("IP geolocation failed");

  const data = (await response.json()) as IpWhoResponse;
  if (!data.success || !data.city || !validCoordinate(data.latitude, -90, 90) || !validCoordinate(data.longitude, -180, 180)) {
    throw new Error("IP geolocation unsuccessful");
  }

  return {
    city: data.city,
    locality: null,
    lat: data.latitude,
    lng: data.longitude,
  };
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: JSON_HEADERS });
}

export async function POST(request: NextRequest) {
  const clientKey = getClientKey(request);
  const rateLimit = await checkRateLimit(`geo:${clientKey}`, 30);

  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: rateLimit.message },
      { status: rateLimit.status, headers: JSON_HEADERS },
    );
  }

  try {
    const body = (await request.json().catch(() => ({}))) as { latitude?: unknown; longitude?: unknown };

    if (body.latitude !== undefined || body.longitude !== undefined) {
      if (!validCoordinate(body.latitude, -90, 90) || !validCoordinate(body.longitude, -180, 180)) {
        return NextResponse.json(
          { error: "Invalid coordinates" },
          { status: 400, headers: JSON_HEADERS },
        );
      }

      const result = await reverseGeocode(body.latitude, body.longitude);
      return NextResponse.json(result, { headers: JSON_HEADERS });
    }

    const result = await ipFallback();
    return NextResponse.json(result, { headers: JSON_HEADERS });
  } catch {
    return NextResponse.json(DEFAULT_GEO, { headers: JSON_HEADERS });
  }
}
