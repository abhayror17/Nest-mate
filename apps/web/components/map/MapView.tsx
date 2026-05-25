"use client";

import { useEffect, useRef } from "react";
import type { Map as LeafletMap, Layer } from "leaflet";

export type MapMarker = {
  lat: number;
  lng: number;
  popup?: string;
};

type MapViewProps = {
  center: [number, number];
  zoom?: number;
  markers?: MapMarker[];
  className?: string;
};

// Minimal typed interface to avoid `any` for the _getIconUrl patch
interface IconDefaultProto {
  _getIconUrl?: unknown;
}

export function MapView({
  center,
  zoom = 15,
  markers = [],
  className = "",
}: MapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<LeafletMap | null>(null);
  const leafletRef = useRef<typeof import("leaflet") | null>(null);

  // Initialize map once on mount
  useEffect(() => {
    if (mapInstanceRef.current) return;

    let cancelled = false;

    async function init() {
      const L = await import("leaflet");

      if (cancelled || !mapRef.current) return;

      // Load Leaflet CSS dynamically (avoids TS type issues with CSS imports)
      if (
        !document.querySelector(
          'link[href*="leaflet@1.9.4/dist/leaflet.css"]'
        )
      ) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href =
          "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        document.head.appendChild(link);
      }

      // Fix default marker icon issue (Leaflet webpack bug)
      delete (L.Icon.Default.prototype as unknown as IconDefaultProto)
        ._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl:
          "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl:
          "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl:
          "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      const map = L.map(mapRef.current, {
        center,
        zoom,
        zoomControl: true,
        scrollWheelZoom: false,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);

      // Add initial markers
      markers.forEach((m) => {
        const marker = L.marker([m.lat, m.lng]).addTo(map);
        if (m.popup) {
          marker.bindPopup(m.popup);
        }
      });

      leafletRef.current = L;
      mapInstanceRef.current = map;
    }

    init();

    return () => {
      cancelled = true;
      mapInstanceRef.current?.remove();
      mapInstanceRef.current = null;
      leafletRef.current = null;
    };
  }, []);

  // Update center and markers when props change
  useEffect(() => {
    const map = mapInstanceRef.current;
    const L = leafletRef.current;
    if (!map || !L) return;

    map.setView(center, zoom);

    // Remove existing markers (except tile layers)
    map.eachLayer((layer: Layer) => {
      if (layer instanceof L.Marker) {
        map.removeLayer(layer);
      }
    });

    // Add new markers
    markers.forEach((m) => {
      const marker = L.marker([m.lat, m.lng]).addTo(map);
      if (m.popup) {
        marker.bindPopup(m.popup);
      }
    });
  }, [center, zoom, markers]);

  return (
    <div
      ref={mapRef}
      className={`rounded-[20px] overflow-hidden border border-line ${className}`}
      style={{ height: "300px", width: "100%", zIndex: 0 }}
    />
  );
}