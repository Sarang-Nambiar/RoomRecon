# RoomRecon

Rental search for Singapore where **the description is the truth**.

Agents tag listings wrong: a "whole unit" turns out to be a common room with the owner staying. RoomRecon reads each description, extracts what it actually says (with the sentence it found it in), ranks results on that, and shows you when a tag contradicts the description.

## What's in it

| Feature | Status |
| --- | --- |
| Search that trusts descriptions over tags, with the quote that proves each match | Live |
| Tag-versus-description mismatch flags on cards and listing pages | Live |
| Contract checker: masks personal details, then rates each clause of a letter of intent or tenancy agreement | Live |
| Demo sign-in, email sign-in and a six-field profile | Live |
| Viewing assistant, chat panel and alerts | Not built yet (the tables exist) |
| WhatsApp handoff, Google Calendar | Not built yet |

## Stack

| Layer | Technology | Used for |
| --- | --- | --- |
| Framework | Next.js 16 (App Router, Cache Components, Turbopack), React 19 | Pages, server actions, the contract API route |
| Language and styling | TypeScript, Tailwind CSS 4 | Everything. Fonts are Bricolage Grotesque and Newsreader via `next/font` |
| Backend | Supabase | See below |
| Models | OpenRouter: `meta/muse-ember-1.1:free` for chat, `openai/text-embedding-3-small` for embeddings | Soft-preference extraction, contract analysis, query and listing vectors |
| PDFs | unpdf | Text extraction on the server |
| Validation | zod | Every model output is parsed against a schema before the app uses it |

### Supabase services

| Service | What it does here |
| --- | --- |
| **Auth** | Email and password sign-in, plus anonymous sign-ins for "Continue as demo user". Sessions live in cookies and are refreshed in `proxy.ts` |
| **Postgres** | Stores agents, listings (with derived attributes and mismatches), profiles and a search cache. Also holds the tables for the future viewing assistant: conversations, messages, alerts and contract analyses |
| **pgvector** | Each listing has a 1536-dimension embedding. Search ranks candidates by cosine distance in SQL |
| **Row Level Security** | Listings and agents are readable by anyone signed in. Profiles, conversations, messages and alerts are readable only by their owner. The search cache has no policies, so only the service role can touch it |
| **Database functions and triggers** | `search_listings_ranked` does filtering and reranking in one call. `handle_new_user` creates a profile for each new user, cloning a demo template for anonymous ones. `protect_profile_flags` stops users editing the demo flag |
| **CLI migrations** | Schema changes live in `supabase/migrations/` and are applied with `supabase db push` |
| **Realtime** | The messages and alerts tables are published for it, ready for the chat panel. Nothing in the app subscribes yet |

Not used: Storage (uploaded PDFs are read in memory and never saved) and Edge Functions (server code runs in Next.js).

## Set it up

You need Node 22.18 or newer (the seed scripts run TypeScript directly), a [Supabase](https://supabase.com) project, an [OpenRouter](https://openrouter.ai) key, and the [Supabase CLI](https://supabase.com/docs/guides/local-development/cli/getting-started).

```bash
git clone https://github.com/Sarang-Nambiar/RoomRecon.git
cd RoomRecon
npm install
cp .env.example .env.local      # then fill it in, see below
```

**1. Create the database.** Link the CLI to your Supabase project and apply the migrations:

```bash
supabase login
supabase link --project-ref <your-project-ref>
supabase db push
```

No CLI? Paste each file in `supabase/migrations/` into the Supabase SQL editor, in filename order.

**2. Allow anonymous sign-ins.** In the Supabase dashboard go to Authentication, then Sign In / Providers, and enable *Allow anonymous sign-ins*. "Continue as demo user" uses them. Also turn off email confirmation so new accounts can sign in straight away.

**3. Load the seed data** (5 agents and 29 listings across 23 areas, all invented, 9 with a tag that contradicts the description):

```bash
node --env-file=.env.local scripts/seed.ts
```

The derived attributes and embeddings are committed in `seed/listings.derived.json`, so seeding makes no model calls. The script also creates a shared demo account if `DEMO_EMAIL` and `DEMO_PASSWORD` are set.

**4. Run it.**

```bash
npm run dev
```

Open http://localhost:3000, choose *Continue as demo user*, and try one of the sample searches. Check configuration any time at `/api/health`, which lists which variables are set without showing values.

### Environment variables

| Variable | Needed | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Project Settings, API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Safe to expose to the browser |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | **Server only.** Bypasses Row Level Security, used for the search cache and seeding. Get it with `supabase projects api-keys --remote <ref>` |
| `OPENROUTER_API_KEY` | Yes | Chat and embeddings. `OPENAI_API_KEY` is also read, for an OpenRouter key kept under the older name |
| `OPENROUTER_CHAT_MODEL` | No | Default `meta/muse-ember-1.1:free` |
| `OPENAI_EMBED_MODEL` | No | Default `text-embedding-3-small`. Must match the model the stored listing vectors were built with |
| `DEMO_EMAIL`, `DEMO_PASSWORD` | No | Fallback shared demo account if anonymous sign-in is unavailable |

Never commit `.env*` files. `.gitignore` already excludes them.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `node --env-file=.env.local scripts/seed.ts` | Replace agents and listings in the database |
| `node --env-file=.env.local scripts/extract.ts` | Re-run attribute extraction and embeddings, rewriting `seed/listings.derived.json`. Makes one model call and one embedding call per listing |

## How it works

**Search.** Plain rules read the hard parts of a query (budget, MRT or area, room type, cooking, aircon, owner staying, utilities, move-in date). A model reads only what is left, the soft wishes like "near a park". In one database call, the hard filters pick candidates and the soft wishes rerank them by vector similarity. Each result shows the quote that proves why it matched.

**Mismatches.** When listings are seeded, a model extracts attributes (room type, cooking allowed, owner staying and so on) from each description, each with a verbatim quote. Tags that contradict those attributes are flagged by deterministic code, not by the model.

**Contract checker.** A PDF's text is extracted, personal details are masked by rules, and only the masked text goes to the model. The result is a summary plus a rating for every clause, with the quoted wording.

Details, with diagrams and the reasoning behind the choices:

- [Architecture](docs/architecture.md): request flow, auth, caching, data model
- [Search](docs/search.md): the pipeline, ranking, failure behaviour, how to add a filter
- [Contract checker](docs/contract-checker.md): masking rules, analysis schema, adding samples
- [Design system](docs/design-system.md): colors, type, and what the yellow and red mean

## Project layout

```
app/                 Routes (search, listings/[id], contracts, about, profile, onboarding)
  actions/           Server actions: auth, profile, search
  api/contracts/     Contract upload and analysis endpoint
components/          UI (ListingCard, SearchPanel, ContractChecker, Navbar, HouseLoader...)
lib/                 Search, rules, PII masking, contract analysis, MRT data, Supabase clients
scripts/             seed.ts, extract.ts
seed/                Fictional agents and listings, plus the derived attributes
supabase/migrations/ Schema and search functions
proxy.ts             Refreshes the session and sends signed-out visitors to /
docs/                In-depth explanations
```

## Deploying

Vercel deploys from Git. Set the environment variables above in the Vercel project settings, and apply any new migrations to your Supabase project with `supabase db push` **before** deploying code that needs them. The contract route sets `maxDuration = 120`, so it needs a Vercel plan that allows long functions.

## Limits

- Photos aren't analysed.
- Contract masking is rule-based, so unusual formats can slip past it. Check the masked text it shows you.
- The contract checker reads text PDFs only, not scans, and is not legal advice.
- The free model tier has rate limits. If the soft-preference call fails, search still works without it.

## Working on it with an AI agent

This project uses a Next.js version with breaking changes. `AGENTS.md` tells agents to read the guides in `node_modules/next/dist/docs/` before writing code. Do the same.
