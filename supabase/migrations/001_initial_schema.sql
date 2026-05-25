-- ============================================================
-- Migration 001 — Initial Schema
-- All core tables (no PostGIS / Pgvector yet)
-- ============================================================

CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT,
  email TEXT NOT NULL,
  avatar_url TEXT,
  user_type TEXT CHECK (user_type IN ('tenant', 'landlord')) DEFAULT 'tenant',
  preferred_city TEXT,
  occupation TEXT CHECK (occupation IN ('student', 'working_professional')),
  college_or_company TEXT,
  gender TEXT CHECK (gender IN ('male', 'female', 'other')),
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cities (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  state TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  listing_count INT DEFAULT 0
);

CREATE TABLE IF NOT EXISTS listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  city_id INT REFERENCES cities(id),

  title TEXT NOT NULL,
  description TEXT,
  ai_summary TEXT,
  listing_type TEXT NOT NULL CHECK (listing_type IN ('pg', 'flat', 'hostel', 'room')),
  gender_preference TEXT CHECK (gender_preference IN ('male', 'female', 'any')) DEFAULT 'any',

  address TEXT NOT NULL,
  locality TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  pincode TEXT,

  rent_monthly INT NOT NULL,
  security_deposit INT,
  is_negotiable BOOLEAN DEFAULT FALSE,

  total_capacity INT,
  available_rooms INT DEFAULT 1,
  room_type TEXT CHECK (room_type IN ('single', 'double', 'triple', 'dormitory')),
  furnishing TEXT CHECK (furnishing IN ('fully_furnished', 'semi_furnished', 'unfurnished')),
  floor_number INT,
  total_floors INT,

  amenities TEXT[] DEFAULT '{}',
  images TEXT[] DEFAULT '{}',
  thumbnail_url TEXT,

  is_active BOOLEAN DEFAULT TRUE,
  is_verified BOOLEAN DEFAULT FALSE,
  is_featured BOOLEAN DEFAULT FALSE,
  views_count INT DEFAULT 0,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS saved_listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, listing_id)
);

CREATE TABLE IF NOT EXISTS contact_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES profiles(id),
  listing_id UUID NOT NULL REFERENCES listings(id),
  message TEXT,
  status TEXT CHECK (status IN ('pending', 'responded', 'closed')) DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  reviewer_id UUID NOT NULL REFERENCES profiles(id),
  rating INT CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(listing_id, reviewer_id)
);
