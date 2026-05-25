-- ============================================================
-- Migration 004 — Row Level Security (RLS) Policies
-- Must be enabled AFTER all table-altering migrations.
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE profiles         ENABLE ROW LEVEL SECURITY;
ALTER TABLE listings         ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_listings   ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews          ENABLE ROW LEVEL SECURITY;

-- ──── Profiles ───────────────────────────────────────────────
-- Anyone can read profiles
CREATE POLICY IF NOT EXISTS "Public profiles readable"
  ON profiles FOR SELECT USING (true);

-- Users can update their own profile
CREATE POLICY IF NOT EXISTS "Users update own profile"
  ON profiles FOR UPDATE USING (auth.uid() = id);

-- ──── Listings ───────────────────────────────────────────────
-- Anon / authenticated users can read active listings
CREATE POLICY IF NOT EXISTS "Active listings readable"
  ON listings FOR SELECT USING (is_active = true);

-- Owners can insert / update / delete their own listings
CREATE POLICY IF NOT EXISTS "Owners manage own listings"
  ON listings FOR ALL USING (auth.uid() = owner_id);

-- ──── Saved Listings ──────────────────────────────────────────
-- Users manage only their own saved listings
CREATE POLICY IF NOT EXISTS "Users manage own saved"
  ON saved_listings FOR ALL USING (auth.uid() = user_id);

-- ──── Contact Requests ────────────────────────────────────────
-- Tenants can create contact requests
CREATE POLICY IF NOT EXISTS "Tenants create contact requests"
  ON contact_requests FOR INSERT WITH CHECK (auth.uid() = tenant_id);

-- Users can read their sent / received contact requests
CREATE POLICY IF NOT EXISTS "Users read own contact requests"
  ON contact_requests FOR SELECT
  USING (
    auth.uid() = tenant_id
    OR EXISTS (SELECT 1 FROM listings WHERE listings.id = contact_requests.listing_id AND listings.owner_id = auth.uid())
  );

-- ──── Reviews ─────────────────────────────────────────────────
-- Anyone can read reviews
CREATE POLICY IF NOT EXISTS "Reviews readable"
  ON reviews FOR SELECT USING (true);

-- Only the reviewer can write reviews (one review per listing per user)
CREATE POLICY IF NOT EXISTS "Users write own reviews"
  ON reviews FOR INSERT
  WITH CHECK (auth.uid() = reviewer_id);
