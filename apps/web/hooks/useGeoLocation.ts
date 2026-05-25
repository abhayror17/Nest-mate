"use client";

import { useCallback, useEffect, useState } from "react";

export type GeoResult = {
  city: string;
  locality: string | null;
  lat: number;
  lng: number;
};

type CachedGeo = GeoResult & { timestamp: number };

const CACHE_KEY = "nestmate_geo";
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

async function detectFromServer(coords?: { latitude: number; longitude: number }): Promise<GeoResult> {
  const res = await fetch("/api/geo/detect", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(coords ?? {}),
  });
  if (!res.ok) throw new Error("IP geolocation failed");
  return res.json();
}

function loadCache(): GeoResult | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const cached: CachedGeo = JSON.parse(raw);
    if (Date.now() - cached.timestamp > CACHE_TTL_MS) {
      localStorage.removeItem(CACHE_KEY);
      return null;
    }
    return { city: cached.city, locality: cached.locality, lat: cached.lat, lng: cached.lng };
  } catch {
    return null;
  }
}

function saveCache(result: GeoResult): void {
  try {
    const cached: CachedGeo = { ...result, timestamp: Date.now() };
    localStorage.setItem(CACHE_KEY, JSON.stringify(cached));
  } catch {
    // localStorage unavailable (private browsing, etc.)
  }
}

export function useGeoLocation() {
  const [detectedCity, setDetectedCity] = useState<GeoResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const detect = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    // 1. Check cache
    const cached = loadCache();
    if (cached) {
      setDetectedCity(cached);
      setIsLoading(false);
      return;
    }

    // 2. Browser Geolocation
    if ("geolocation" in navigator) {
      try {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) =>
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            timeout: 10000,
            enableHighAccuracy: false,
          }),
        );
        const result = await detectFromServer({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
        saveCache(result);
        setDetectedCity(result);
        setIsLoading(false);
        return;
      } catch {
        // Fall through to IP fallback
      }
    }

    // 3. IP fallback
    try {
      const result = await detectFromServer();
      saveCache(result);
      setDetectedCity(result);
    } catch (ipErr) {
      setError(ipErr instanceof Error ? ipErr.message : "Could not detect location");
      // Default: Bangalore coordinates
      const fallback: GeoResult = { city: "Bangalore", locality: null, lat: 12.9716, lng: 77.5946 };
      setDetectedCity(fallback);
    }

    setIsLoading(false);
  }, []);

  useEffect(() => {
    detect();
  }, [detect]);

  return { detectedCity, isLoading, error, refreshGeo: detect };
}
