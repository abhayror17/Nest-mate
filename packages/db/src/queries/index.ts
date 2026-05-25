/**
 * Reusable raw SQL queries (PostGIS / Pgvector / full text).
 * Prisma handles relational CRUD. Use client.$queryRaw here.
 *
 * @module @nestmate/db/queries
 */

import { prisma } from "../index";

// Full-text search via Postgres tsvector index
export async function searchListingsFts(params: {
  q?: string;
  cityId?: number;
  limit?: number;
  offset?: number;
}) {
  const { q, cityId, limit = 12, offset = 0 } = params;

  if (q) {
    return prisma.$queryRawUnsafe(
      `SELECT * FROM listings 
       WHERE is_active = true 
       ${cityId ? "AND city_id = $1" : ""}
       AND to_tsvector('english', title || ' ' || COALESCE(description, '') || ' ' || locality || ' ' || city) @@ plainto_tsquery('english', $2)
       ORDER BY created_at DESC
       LIMIT $${cityId ? 3 : 2} OFFSET $${cityId ? 4 : 3}`,
      ...(cityId ? [cityId, q, limit, offset] : [q, limit, offset])
    );
  }

  const where: any = { isActive: true };
  if (cityId) where.cityId = cityId;

  return prisma.listing.findMany({
    where,
    take: limit,
    skip: offset,
    orderBy: { createdAt: "desc" },
  });
}

// Pgvector cosine similarity search
export async function searchByEmbedding(params: {
  embedding: number[];
  matchCount?: number;
  cityId?: number;
}) {
  const { embedding, matchCount = 12, cityId } = params;

  const rows = await prisma.$queryRawUnsafe(
    `SELECT *
     FROM listings
     WHERE is_active = true
       ${cityId ? "AND city_id = $1" : ""}
     ORDER BY embedding <=> $2::vector
     LIMIT $${cityId ? 3 : 2}`,
    cityId ? [cityId, JSON.stringify(embedding), matchCount] : [JSON.stringify(embedding), matchCount]
  );

  return rows as any[];
}

// Geo radius search using PostGIS
export async function searchByRadius(params: {
  latitude: number;
  longitude: number;
  radiusKm?: number;
  cityId?: number;
  limit?: number;
}) {
  const { latitude, longitude, radiusKm = 5, cityId, limit = 12 } = params;
  const radiusMeters = radiusKm * 1000;

  const rows = await prisma.$queryRawUnsafe(
    `SELECT *,
            ST_Distance(geo_location, ST_MakePoint($1, $2)::geography) / 1000 AS distance_km
     FROM listings
     WHERE is_active = true
       ${cityId ? "AND city_id = $3" : ""}
       AND ST_DWithin(geo_location, ST_MakePoint($1, $2)::geography, $${cityId ? 4 : 3})
      ORDER BY distance_km ASC
      LIMIT $${cityId ? 5 : 4}`,
    cityId ? [longitude, latitude, cityId, radiusMeters, limit] : [longitude, latitude, radiusMeters, limit]
  );

  return rows as any[];
}

export default { searchListingsFts, searchByEmbedding, searchByRadius };