# NestMate Progress Tracker

Last updated: 2026-05-25

This file tracks what is actually implemented in the repo. Use the phase plans in `docs/plans/` for detailed execution notes; use this file for the current project status.

## Overall Status

| Area | Status | Notes |
|---|---|---|
| Phase 1 - Foundation | Done | Monorepo, shared packages, validators, Prisma schema, Supabase migrations/functions, base tooling. |
| Phase 2 - Frontend Core | Done | Landing, listing browse, listing detail, city pages, Leaflet maps, loading/error states. |
| Phase 3 - Frontend AI + Geo UX | Done | AI search, chat widget, geo detection route/hook, rate-limited API routes, shared AI package. |
| Phase 4 - Auth & Dashboard UI | In progress | Mock auth, login/register, onboarding, dashboard tabs are present. Listing creation form/page still pending. |
| Phase 5 - Backend/API Contracts | Not started | Supabase browser/server clients, real auth integration, listings CRUD, profile integration. |
| Phase 6 - AI Layer Integration | Not started | AI search and chat still use mock data; embeddings are not connected to listing lifecycle. |
| Phase 7 - Database Finalization | Not started | Migrations and seed files exist, but live Supabase migration/seed verification is pending. |
| Phase 8 - Polish | Not started | Performance, accessibility, visual QA, CI/CD hardening, production readiness. |

## Phase Checklist

### Phase 1 - Foundation

- [x] Turborepo workspace configured.
- [x] `apps/web` Next.js App Router app created.
- [x] `packages/validators` with shared Zod schemas.
- [x] `packages/db` with Prisma schema and query placeholders.
- [x] `packages/ai` shell and AI wrappers.
- [x] `packages/ui` shell.
- [x] Supabase migrations, seed file, and edge function folders created.
- [x] Root scripts for `dev`, `build`, `lint`, and `typecheck`.

### Phase 2 - Frontend Core

- [x] Landing page with hero, search entry, cities, featured listings, and testimonials.
- [x] Listings browse page using mock listings.
- [x] Listing cards and grid components.
- [x] Listing detail page with gallery, AI summary, detail sections, map, and similar listings.
- [x] Listing detail loading and error states.
- [x] Static city pages with ISR.
- [x] Leaflet map wrapper with dynamic client import.
- [x] Root providers and layout shell.

Plan: `docs/plans/2026-05-25-phase2-frontend-core.md`

### Phase 3 - Frontend AI + Geo UX

- [x] Natural-language `AISearchBar`.
- [x] `/search` results page with AI intent chips, explanation, results, and map toggle.
- [x] `useAISearch` hook backed by `/api/ai/search`.
- [x] `/api/ai/search` route using Groq intent parsing, mock-listing filtering, and Claude explanation.
- [x] `NestMateChat` floating chat widget.
- [x] `useChatStream` hook for SSE-style streaming.
- [x] `/api/ai/chat` route using Claude streaming.
- [x] `useGeoLocation` hook with 24-hour local cache.
- [x] `/api/geo/detect` server route for reverse geocoding and IP fallback.
- [x] AI intent output validated with `aiIntentSchema`.
- [x] AI/geo endpoints use shared rate limiter.
- [x] Persistent production rate limiting supported via Vercel KV / Upstash Redis REST env vars.

Plan: `docs/plans/2026-05-25-phase3-frontend-ai-geo.md`

Implementation notes:

- Geo lookup was moved server-side after implementation review. The original Phase 3 plan's browser Nominatim/IP fallback guidance is stale.
- Production deployments must configure `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` or compatible `KV_REST_API_*` vars.
- Search and chat still operate on mock listing data; real data integration belongs to Phases 5-6.

### Phase 4 - Auth & Dashboard UI

- [x] Mock auth helper in `apps/web/lib/auth.ts`.
- [x] `AuthProvider` and `useAuth` hook.
- [x] Root layout wired with `AuthProvider`.
- [x] Login form.
- [x] Register form.
- [x] Login/register page.
- [x] Onboarding form.
- [x] `/onboarding` page.
- [x] Navbar auth menu and sign-out path.
- [x] Dashboard page with auth guard.
- [x] Dashboard tabs.
- [x] Saved listings tab.
- [x] Contact requests tab.
- [x] Landlord "My Listings" dashboard tab using mock listings.
- [ ] Landlord create-listing form component.
- [ ] `/listings/new` page.
- [ ] Listing card save button fully wired to dashboard saved-listing storage.
- [ ] Phase 4 full smoke test.

Plan: `docs/plans/2026-05-25-phase4-auth-dashboard.md`

Implementation notes:

- Auth is mock/localStorage only. Do not treat it as secure or production auth.
- Phase 5 should replace the auth helper/provider internals with Supabase Auth while preserving the `useAuth()` interface where practical.
- Dashboard data is still mock/localStorage-driven.

### Phase 5 - Backend/API Contracts

- [ ] Install and configure Supabase browser client.
- [ ] Install and configure Supabase server client.
- [ ] Replace mock auth with Supabase Auth.
- [ ] Create/update profile records after auth.
- [ ] Add listings CRUD API contracts.
- [ ] Add protected landlord listing creation flow.
- [ ] Replace local saved listings with backend-backed saved listings.
- [ ] Add API-level Zod validation for all new backend inputs.

### Phase 6 - AI Layer Integration

- [ ] Connect AI search to Supabase/Postgres queries.
- [ ] Connect semantic search to pgvector.
- [ ] Connect geo search to PostGIS radius queries.
- [ ] Connect chat to real listing context.
- [ ] Generate embeddings on listing create/update.
- [ ] Add failure fallbacks for AI provider outages.

### Phase 7 - Database Finalization

- [ ] Run Supabase migrations in the target project.
- [ ] Verify PostGIS extension.
- [ ] Verify pgvector extension.
- [ ] Seed database.
- [ ] Verify RLS policies table by table.
- [ ] Verify storage buckets and file-type rules.

### Phase 8 - Polish

- [ ] Mobile QA at 375px for all primary flows.
- [ ] Desktop QA at 1440px for all primary flows.
- [ ] Accessibility pass for forms, modals, nav, and chat.
- [ ] Performance audit.
- [ ] Production environment variable audit.
- [ ] CI/CD verification.
- [ ] Remove or update stale implementation plans.

## Current Verification Snapshot

Recent checks after Phase 3 fixes:

- [x] `npm run typecheck`
- [x] `npm run lint`
- [x] `npm run build` outside sandbox

Notes:

- Sandboxed `npm run build` can fail with Next.js worker `spawn EPERM`; the same build has passed outside the sandbox.
- Root lint currently passes, but `packages/db/src/queries/index.ts` still reports cached warnings in its package output. These are existing backend-query typing warnings, not Phase 3 web blockers.

## Known Gaps And Risks

- Phase 4 is not complete until listing creation and save-listing wiring are finished.
- `docs/plans/2026-05-25-phase3-frontend-ai-geo.md` contains stale geo implementation details.
- AI search and chat are still mock-data-backed.
- Rate limiting is production-ready only when Redis/KV REST env vars are configured.
- Supabase migrations exist, but live database verification is not done.
- `packages/ui` remains an empty shared UI shell.

## Next Recommended Work

1. Finish Phase 4 listing creation: create `CreateListingForm` and `/listings/new`.
2. Extract saved-listing localStorage helpers into a shared `apps/web/lib/savedListings.ts`.
3. Wire `ListingCard` save button to the shared saved-listing helper.
4. Run a Phase 4 smoke test for login, onboarding, dashboard, saved listings, and landlord paths.
5. Update Phase 3 plan with a short amendment explaining the server-side geo route and persistent rate limiter.
