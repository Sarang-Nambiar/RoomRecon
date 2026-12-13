# Search

A search runs in three stages: rules, then a parallel model step, then one database call.

```
"master room near one-north with a pool, under $1.8k, can cook"
        │
        ▼
 1. Rules (lib/rules.ts, instant)
        hard filters: { max_price: 1800, area: ["one-north"], room_type: master_room, cooking_allowed: true }
        leftover words: "pool"
        │
        ├─────────────────────────────┐
        ▼                             ▼
 2a. Embed the whole query      2b. Model reads leftover words
        │                             "swimming pool"  ──► embed it
        └──────────────┬──────────────┘
                       ▼
 3. search_listings_ranked (one SQL call)
        filter → take the 24 closest to the query → rerank with the soft vector → top 12
```

## 1. Rules (`lib/rules.ts`)

`parseHard` reads the parts of a query that have a right answer. It takes about a millisecond and never calls the network.

| It reads | Examples |
| --- | --- |
| Budget | "under $1,500", "$1.8k", "between $2000 and $3500", "at least $900" |
| Area or MRT | Any place name found in the seed listings, so "Bukit Batok or Jurong East" gives two |
| Room type | "common room", "master room", "whole unit" |
| Bedrooms | "3 bedroom", "2BR", "studio" (HDB "4-room" is ignored, it counts the living room) |
| House rules | "can cook", "aircon", "no owner staying", "utilities included", "visitors allowed" |
| Move-in | "moving in Feb", "from 15 March", "now" (a month means the next time it comes around) |

Negations like "no cooking" are consumed without setting a filter. Words the rules don't use ("quiet", "pet friendly", "swimming pool") become the **leftover words**.

If there is no budget, no area and no room type, search returns one follow-up question instead of results ("What's your budget, and which area or MRT station?"). The user can press *Search anyway*.

### Filters set by hand

The Filters button under the search box exposes every hard filter without typing: monthly budget, available-by date, type of unit, bedrooms (1+ to 4+), MRT stations and areas (with line colors), and must-haves (cooking, aircon, owner not staying, utilities, visitors). They are sent with the query and validated on the server (`ManualSchema` in `lib/search.ts`).

Where a typed query and a filter both set the same thing, **the filter wins**. A search can be filters only: the box may stay empty, and the filters become the text the results are ranked against. Choosing any filter also skips the follow-up question, since the user has said what they want.

**Bedrooms** is read only from explicit wording, in `scripts/extract.ts`, the bedrooms migration and `lib/rules.ts`, which all use the same pattern. Listings that don't state a count stay in the results, like every other attribute.

## 2. The model step (`lib/search.ts`)

Only when leftover words exist, the model is asked for the **soft preferences**: amenities, surroundings, feel. It is told to ignore everything the rules already handle. The reply is `{ "soft": "..." }`, validated with zod.

- The call has a 6 second timeout (`SOFT_TIMEOUT_MS`). If it times out or errors, search carries on without soft preferences and logs `soft preferences skipped`.
- Results are cached in `search_cache` under `soft:v1:<hash of the query>`. Bump the `v1` if you change the prompt.
- It runs **in parallel** with embedding the query, so it adds little to the total time when it is needed, and nothing when it isn't.

## 3. Filter and rerank (`search_listings_ranked`)

1. **Filter.** Budget, area, room type and the yes/no rules are applied. A listing is dropped only when the description *contradicts* a filter. If the description says nothing about cooking, a "can cook" search keeps it.
2. **Candidate pool.** The 24 listings closest to the full query vector.
3. **Rerank.** Each candidate scores `0.4 × query similarity + 0.6 × soft similarity`. Without soft preferences the score is just query similarity.
4. **Return** the top 12 with all listing columns, so the app needs one round trip.

The weights are the `soft_weight` argument, and the sizes are `pool` and `k`.

## What the user sees

`explain()` in `lib/search.ts` builds the "why it matched" ticks from the listing's `derived` attributes and the filters that were applied. Each tick carries the evidence quote. It also adds notes for restrictions the user didn't ask about (owner staying, no cooking, gender restrictions), so they aren't surprised later. Mismatch badges come straight from `listings.mismatches`.

The chips above the results are the parsed filters plus the soft phrase, so the user can see what was understood.

## Limits

- Rules only understand phrasings they know. A budget written as "cheap-ish" has no effect on filtering, but it still shapes the query vector.
- Rate limit: 10 searches per minute per user, kept in memory, so it resets on a cold start.
- Embedding similarity is weak at telling "can cook" from "no cooking". That is why cooking is a hard filter from the rules and not left to the vectors.

## Adding a filter

1. Add the field to `HardFilters` and a pattern in `parseHard` (`lib/rules.ts`).
2. Add the condition to a new migration of `search_listings_ranked`, and a control in `components/SearchFilters.tsx` plus the field in `lib/filters.ts` and `ManualSchema`. Treat a missing derived value as a pass.
3. If the attribute isn't extracted yet, add it to `scripts/extract.ts`, re-run it, and re-seed.
4. Add a line to `understood()` in `components/SearchPanel.tsx` so it shows as a chip, and to `explain()` for the tick.
