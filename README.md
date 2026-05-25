# NestMate

> *Your home, away from home*

Geo-aware rental discovery platform for college students and IT bachelor professionals relocating to a new Indian city.

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Setup environment
cp .env.example .env
# fill in Supabase + AI API keys

# 3. Run DB migrations (Supabase)
supabase db push

# 4. Seed data
supabase db seed

# 5. Start dev server
npm run dev
```

## Architecture

- **Frontend:** Next.js 14 (App Router) + Tailwind + shadcn/ui
- **Backend:** Supabase (Postgres + PostGIS + Pgvector + Auth) + tRPC 11
- **AI Layer:** Claude (summarizer, chat) + Groq (intent parsing) + Pgvector (semantic search)
- **Maps:** Leaflet + OpenStreetMap
- **Monorepo:** Turborepo

See [AGENTS.md](AGENTS.md) for the full build specification.

## Monorepo Structure

```
nestmate/
├── apps/web/          Next.js 14 frontend
├── apps/docs/         Docusaurus docs site
├── packages/
│   ├── ai/            Shared AI logic (Claude + Groq)
│   ├── db/            Prisma ORM layer
│   ├── ui/            Shared UI component library
│   └── validators/    Shared Zod schemas
├── supabase/          Migrations, Edge Functions, seed data
└── turbo.json         Turborepo pipeline config
```

## Build Order

Follow `AGENTS.md → 📋 Build Order (Phase 1–7)`.

## Tech Stack

| Layer | Stack |
|---|---|
| Frontend | Next.js 14, TypeScript 5, Tailwind 3, shadcn/ui |
| API | Supabase JS 2, tRPC 11, Zod 3 |
| Database | Postgres + PostGIS + Pgvector |
| AI | Claude API, Groq SDK, OpenAI embeddings |
| Maps | Leaflet + OpenStreetMap |

## License

MIT
