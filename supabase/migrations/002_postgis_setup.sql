-- ============================================================
-- Migration 002 — PostGIS Geo Setup
-- Enables PostGIS extension and adds geo_location column
-- ============================================================

-- Enable PostGIS extension (requires superuser — run once in Supabase SQL panel)
-- CREATE EXTENSION IF NOT EXISTS postgis;

-- Add geo_location column to listings (GEOGRAPHY type for accurate distance calc)
ALTER TABLE listings
  ADD COLUMN IF NOT EXISTS geo_location GEOGRAPHY(Point, 4326);

-- GIST index for fast geo queries (radius / bounding box lookups)
CREATE INDEX IF NOT EXISTS listings_geo_idx
  ON listings
  USING GIST (geo_location);
