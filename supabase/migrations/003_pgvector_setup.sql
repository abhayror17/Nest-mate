-- ============================================================
-- Migration 003 — Pgvector Embedding Setup
-- Enables pgvector extension and adds embedding column
-- Must be run AFTER postgis_setup (not dependent but good order)
-- ============================================================

-- Enable pgvector extension (run once in Supabase SQL panel)
-- CREATE EXTENSION IF NOT EXISTS vector;

-- Add embedding column to listings (1536-dim for text-embedding-3-small)
ALTER TABLE listings
  ADD COLUMN IF NOT EXISTS embedding VECTOR(1536);

-- IVF-Flat index for cosine similarity search
CREATE INDEX IF NOT EXISTS listings_embedding_idx
  ON listings
  USING ivfflat (embedding vector_cosine_ops)
  WITH (lists = 100);
