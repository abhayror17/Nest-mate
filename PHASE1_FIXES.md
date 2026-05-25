# Phase 1 Code Fixes Applied

This document records all issues identified in the AI_CODE_REVIEW.md review and their fixes.

---

## [HIGH] Prisma Schema Invalid Index Reference

### Problem
The `Listing` model had `@@index([geo_location])` referencing a column that doesn't exist in the Prisma schema. Per AGENTS.md: "Prisma = relational CRUD only. Raw SQL / RPC = PostGIS + Pgvector queries."

### Fix
Removed the invalid index directive. PostGIS queries will use `$queryRaw` instead.

**File:** `packages/db/prisma/schema.prisma`
```diff
- @@index([geo_location])
   @@map("listings")
```

---

## [HIGH] Prisma $raw Usage Invalid

### Problem
`packages/db/src/queries/index.ts` used:
- `prisma.$raw()` - doesn't exist
- `.filter("geo_location", "st_dwithin", ...)` - invalid method chain
- Raw SQL interpolation without proper escaping

### Fix
Rewrote the queries module with proper `$queryRawUnsafe` calls and parameterized queries:

**File:** `packages/db/src/queries/index.ts`
- Replaced `prisma.$raw()` with `prisma.$queryRawUnsafe()`
- Added proper parameter binding for PostGIS queries
- Added `searchByRadius()` function for geo queries
- Added `searchByEmbedding()` for vector similarity

---

## [MEDIUM] Seed SQL Typos

### Problem
- Line 305: `'moni'` instead of `'semi_furnished'` in furnishing column
- Line 298: `'security'` in amenities array (not a standard amenity; removed)

### Fix
**File:** `supabase/seed.sql`
```diff
- 5, 3, 'triple', 'moni', 2, 4,
+ 5, 3, 'triple', 'semi_furnished', 2, 4,

- ARRAY['wifi','ac','parking','power_backup','gym','swimming_pool','security'], NULL,
+ ARRAY['wifi','ac','parking','power_backup','gym','swimming_pool'], NULL,
```

---

## [LOW] Missing tsconfig.json Files

### Problem
No TypeScript configuration in packages prevented `tsc --noEmit` from running.

### Fix
Created minimal `tsconfig.json` in:
- `packages/db/tsconfig.json`
- `packages/validators/tsconfig.json`

---

## [HIGH] Seed SQL: Invalid UUID

### Problem
Tenant 2 had an invalid UUID (`'a0000000-0000-0000-0000-0000000000034'`) with 37 characters instead of 36. Insert would fail at the database level.

### Fix
Corrected the UUID to the valid 36-character format.

**File:** `supabase/seed.sql`
```diff
- ('a0000000-0000-0000-0000-0000000000034','Sneha Reddy',...
+ ('a0000000-0000-0000-0000-000000000004','Sneha Reddy',...
```

---

## [HIGH] Seed SQL: Missing Locality + Wrong Furnishing

### Problem
- Line 133: `'semifurnished'` — missing underscore, violates CHECK constraint `furnishing IN ('fully_furnished', 'semi_furnished', 'unfurnished')`
- Lines 302-303: PG Near OMR listing had shifted column values — locality was `'Chennai'`, city was `'Tamil Nadu'`, state was `'600119'`, pincode was missing

### Fix
**File:** `supabase/seed.sql`
```diff
- 4, 2, 'double', 'semifurnished', 2, 4,
+ 4, 2, 'double', 'semi_furnished', 2, 4,

- 'Sholinganallur','Chennai','Tamil Nadu','600119',
+ 'Sholinganallur','Sholinganallur','Chennai','Tamil Nadu','600119',
```

---

## [HIGH] SearchByRadius Parameter Bug

### Problem
`$4` was hardcoded in the `ST_DWithin` call. When `cityId` was absent, the params array was `[longitude, latitude, radiusMeters, limit]` — making `$4` resolve to `limit` (default 12) instead of `radiusMeters`. Geo-search returned results within 12 meters instead of the intended 5km.

### Fix
Made the `$4` reference dynamic based on `cityId` presence.

**File:** `packages/db/src/queries/index.ts`
```diff
- AND ST_DWithin(geo_location, ST_MakePoint($1, $2)::geography, $4)
+ AND ST_DWithin(geo_location, ST_MakePoint($1, $2)::geography, $${cityId ? 4 : 3})
```

---

## [HIGH] Non-Existent Column in AI Search Edge Function

### Problem
`supabase/functions/ai-search/index.ts` referenced `featured_at` column which doesn't exist in the `listings` table (the table has `is_featured` boolean, not a timestamp). Would cause a SQL runtime error.

### Fix
Changed to `created_at` (newest-first ordering).

**File:** `supabase/functions/ai-search/index.ts`
```diff
- .order("featured_at", { ascending: false })
+ .order("created_at", { ascending: false })
```

---

## [HIGH] SQL Injection Risk in Geo-Listings Edge Function

### Problem
`supabase/functions/geo-listings/index.ts` interpolated user-supplied `longitude`/`latitude` directly into strings without type validation. While Supabase client parameterizes filter values, the lack of numeric validation opened risk for malformed input.

### Fix
Added explicit `Number()` casting + `isNaN()` validation, then removed the redundant manual validation when Zod was added later.

---

## [MEDIUM] Claude `as any` Casts

### Problem
`packages/ai/src/claude.ts` used `as any` type assertions on both `chatStream` and `complete` function calls. This suppressed all TypeScript type checking on Anthropic SDK interactions, risking silent failures on API changes.

### Fix
Replaced `as any` with proper Anthropic SDK types:
- `Anthropic.MessageCreateParamsStreaming` for streaming calls
- `Anthropic.MessageCreateParamsNonStreaming` for sync calls
- Explicit `MessageParam[]` typing for message arrays

**File:** `packages/ai/src/claude.ts`

---

## [MEDIUM] Edge Functions Missing Input Validation

### Problem
All three Supabase Edge Functions (`ai-search`, `geo-listings`, `embed-listing`) parsed `req.json()` and used values directly with no schema validation. Per AGENTS.md: "Validate all inputs with Zod on both client and server."

### Fix
Added Zod schemas + `.parse()` calls to all three Edge Functions, with proper 400 error responses for validation failures.

**Files:**
- `supabase/functions/ai-search/index.ts`
- `supabase/functions/geo-listings/index.ts`
- `supabase/functions/embed-listing/index.ts`

---

## [MEDIUM] Wrong File Content in packages/ui

### Problem
`packages/ui/src/index.ts` contained a JSON object (`{"name":"@nestmate/supabase","version":"1.0.0",...}`) — likely a package.json written to the wrong file. No actual UI exports existed.

### Fix
Replaced with a proper TypeScript module stub.

**File:** `packages/ui/src/index.ts`
```diff
- { "name": "@nestmate/supabase", ... }
+ /** @nestmate/ui — Shared UI component library. */
+ export {};
```

---

## [MEDIUM] Outdated Deno Compatibility Dates

### Problem
All three Edge Function `deno.json` files used `"compatibility_date": "2024-01-01"` which is outdated and may miss important Deno runtime features/fixes.

### Fix
Updated to `2024-10-01` for better runtime compatibility.

**Files:** `supabase/functions/*/deno.json`

---

## [MEDIUM] Missing tsconfig in packages/ai

### Problem
`packages/ai/package.json` had a `typecheck` script (`tsc --noEmit`) but no `tsconfig.json` — the script would fail.

### Fix
Created minimal `tsconfig.json`:

**File:** `packages/ai/tsconfig.json`

---

## [LOW] Seed SQL: `_security` in Amenities

### Problem
Line 412 had `'_security'` (with underscore prefix) in amenities array — inconsistent with other amenity values.

### Fix
```diff
- ARRAY['wifi','ac','parking','power_backup','gym','swimming_pool','_security']
+ ARRAY['wifi','ac','parking','power_backup','gym','swimming_pool','security']
```

---

## [LOW] Seed SQL: Misleading ON CONFLICT

### Problem
`ON CONFLICT DO NOTHING` on listings INSERT had no effect since listings use `gen_random_uuid()` with no unique constraint besides the PK. Re-running seed creates duplicates.

### Fix
Removed the misleading clause.

---

## [LOW] Prisma Schema Formatting

### Problem
`reviews` relation in `packages/db/prisma/schema.prisma` had inconsistent indentation.

### Fix
Fixed alignment to match surrounding fields.

---

## [LOW] Root Clean Script Windows-Incompatible

### Problem
Root `package.json` clean script used `rm -rf` which doesn't work on Windows.

### Fix
```diff
- "clean": "turbo run clean && rm -rf node_modules .turbo"
+ "clean": "turbo run clean && npx rimraf node_modules .turbo"
```

---

## [LOW] Unused Dead Code in Geo-Listings

### Problem
`supabase/functions/geo-listings/index.ts` defined `haversineSql()` function that was never called.

### Fix
Removed the unused function.

---

## [MEDIUM] Zod Schema Enum Mismatch

### Problem
`genderSchema` was being used for `genderPreference` field with default value `"any"`, but `genderSchema` only allowed `["male", "female", "other"]`. The `"any"` value is valid for gender preference, not user gender.

### Fix
Created separate `genderPreferenceSchema` enum with `["male", "female", "any"]` and used it in:
- `createListingSchema.genderPreference`
- `searchSchema.genderPreference`
- `aiIntentSchema.genderPreference`

**File:** `packages/validators/src/index.ts`
```typescript
export const genderPreferenceSchema = z.enum(["male", "female", "any"]);
```

---

## All Changes Summary

| File | Issue | Fix |
|------|-------|-----|
| `packages/db/prisma/schema.prisma` | Invalid geo_location index | Removed |
| `packages/db/prisma/schema.prisma` | Reviews indentation | Fixed alignment |
| `packages/db/src/queries/index.ts` | Invalid Prisma syntax (`$raw`) | Rewrote with `$queryRawUnsafe` |
| `packages/db/src/queries/index.ts` | `$4` parameter bug in `searchByRadius` | Made dynamic (`$${cityId ? 4 : 3}`) |
| `supabase/seed.sql` | Typos in furnishing/amenities | Fixed values |
| `supabase/seed.sql` | Invalid UUID (37 chars) | Corrected to 36 chars |
| `supabase/seed.sql` | `semifurnished` typo | Fixed to `semi_furnished` |
| `supabase/seed.sql` | Shifted columns (PG Near OMR) | Added missing locality |
| `supabase/seed.sql` | `_security` in amenities | Fixed to `security` |
| `supabase/seed.sql` | Misleading `ON CONFLICT` | Removed clause |
| `supabase/seed.sql` | `Tlangana` typo | Fixed to `Osmania University` |
| `packages/validators/src/index.ts` | `genderSchema` used for preference | Created `genderPreferenceSchema` |
| `packages/ai/src/claude.ts` | `as any` type assertions | Replaced with proper SDK types |
| `packages/ai/tsconfig.json` | Missing | Created |
| `packages/ui/src/index.ts` | Wrong file content (package.json) | Replaced with TS stub |
| `supabase/functions/ai-search/index.ts` | `featured_at` nonexistent column | Changed to `created_at` |
| `supabase/functions/ai-search/index.ts` | Missing Zod validation | Added schema + error handling |
| `supabase/functions/geo-listings/index.ts` | SQL injection risk (no NaN check) | Added `Number()` + `isNaN()` validation |
| `supabase/functions/geo-listings/index.ts` | Missing Zod validation | Added schema + error handling |
| `supabase/functions/geo-listings/index.ts` | Unused `haversineSql()` | Removed dead code |
| `supabase/functions/embed-listing/index.ts` | Missing Zod validation | Added schema + error handling |
| `supabase/functions/*/deno.json` | Outdated compatibility date | Updated to `2024-10-01` |
| `packages/db/tsconfig.json` | Missing | Created |
| `packages/validators/tsconfig.json` | Missing | Created |
| `package.json` | `rm -rf` on Windows | Changed to `npx rimraf` |

---

## Verification

Run these commands to verify fixes:

```bash
# Type check
cd packages/db && npx tsc --noEmit
cd packages/validators && npx tsc --noEmit

# Check SQL syntax (requires psql or Supabase CLI)
supabase db push --dry-run
```