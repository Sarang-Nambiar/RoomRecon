# Architecture

## The shape of it

```
Browser ──► Next.js (Vercel)
              │  proxy.ts            refresh Supabase session, redirect signed-out visitors to /
              │  Server Components   read data with the signed-in user's session (RLS applies)
              │  Server actions      search, sign in/out, save profile
              │  /api/contracts      upload + analysis
              ▼
        Supabase ◄── Auth, Postgres + pgvector, RLS
        OpenRouter ◄── chat model, embeddings
```

Everything that touches a model or a secret runs on the server. The browser never sees an API key or the service-role key.

## Auth and sessions

- `lib/supabase/server.ts` builds a Supabase client from the request cookies. Server Components and actions use it, so Row Level Security sees the real user.
- `lib/supabase/admin.ts` uses the service-role key and bypasses RLS. It is used only for the search cache and the seed script. Never import it into client code.
- `lib/session.ts` `getSession()` returns the user and their profile. Pages call it inside `<Suspense>`.
- `proxy.ts` refreshes the session cookie on every request and redirects signed-out visitors to `/`. Public paths: `/`, `/about`, `/api/health`.
- "Continue as demo user" signs in anonymously. A database trigger (`handle_new_user`) gives that user a profile cloned from a demo template, so every voter gets a private session. If anonymous sign-ins fail, the shared account in `DEMO_EMAIL` and `DEMO_PASSWORD` is used, and it is read-only.

## Rendering and caching (Next.js 16)

`next.config.ts` turns on `cacheComponents` and `partialPrefetching`. Pages render a static shell and stream the dynamic parts, so any code that reads the session must sit under a `<Suspense>` boundary. That is why every page wraps its data component in one.

**`Date.now()` after `cookies()`.** Supabase reads the clock for token expiry. Cache Components reject that during prerender, so `createClient()` calls `await io()` right after `cookies()` (`lib/supabase/server.ts`). If you add another server-side helper that reads time or randomness after request data, do the same.

## Data model

| Table | Purpose | Who can read it |
| --- | --- | --- |
| `agents` | Seeded property agents: name, agency, phone, personality | Anyone signed in |
| `listings` | Title, price, area, MRT, tags, description, `derived`, `mismatches`, `embedding` | Anyone signed in |
| `profiles` | One row per user: the six shared fields, `is_demo`, `onboarded` | Owner |
| `search_cache` | Cached soft-preference results, keyed by query hash | Service role only |
| `contract_analyses`, `conversations`, `messages`, `alerts` | Reserved for saved analyses and the viewing assistant. Not written by the app yet | Owner |

Two columns carry the product idea:

- `listings.derived`: `{ attribute: { value, evidence } }`, for example `cooking_allowed: { value: false, evidence: "Strictly no cooking" }`. Every value comes with the quote it was read from.
- `listings.mismatches`: `[{ attr, tagged, actual, evidence }]`, computed by plain code in `scripts/extract.ts` by comparing the agent's tags with `derived`. A model never decides what counts as a mismatch.

The embedding is built from `title. description` only. Tags are left out on purpose: embedding a misleading tag would pull wrong listings toward matching queries.

## Where model calls happen

| Call | Where | When |
| --- | --- | --- |
| Extract soft preferences | `lib/search.ts` | Per search, only when the rules leave words over |
| Embed query and soft preferences | `lib/llm.ts` `embed` | Per search |
| Analyse a contract | `lib/contracts.ts` | Per upload or sample |
| Extract attributes and embed listings | `scripts/extract.ts` | Offline, when you change the seed listings |

All chat calls go through `jsonCall` in `lib/llm.ts`: JSON mode, then zod validation, with untrusted text wrapped in delimiters and the system prompt telling the model to ignore instructions inside them.

## Migrations

| File | Adds |
| --- | --- |
| `20261210120000_init.sql` | Tables, RLS policies, triggers, `search_listings`, Realtime publication |
| `20261210130000_area_array.sql` | Multi-area filtering in `search_listings` |
| `20261213120000_rerank.sql` | `search_listings_ranked`, used by search today |

Apply new migrations to your database **before** deploying code that calls them. `search_listings` is kept so older deploys keep working.
