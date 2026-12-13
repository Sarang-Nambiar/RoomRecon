"use client";

import { useState, useTransition } from "react";
import { search, type SearchOutcome } from "@/app/actions/search";
import ListingCard from "@/components/ListingCard";
import SearchFilters from "@/components/SearchFilters";
import { activeFilterCount, NO_FILTERS, type ManualFilters } from "@/lib/filters";
import PageLoading from "@/components/PageLoading";
import ProfileSummary from "@/components/ProfileSummary";
import type { Profile } from "@/lib/types";

const SAMPLES = [
  "Common room near Buona Vista under $1,500, can cook, aircon, moving in Feb, 12 months",
  "Common room in Clementi under $1,500",
  "Common room in Bukit Batok or Jurong East under $1,000, utilities included, aircon",
];

// What the search understood, as short phrases shown back to the user.
function understood(o: Extract<SearchOutcome, { kind: "results" }>): string[] {
  const f = o.parsed.filters;
  return [
    f.room_type?.replace("_", " "),
    f.area && `near ${f.area.join(" or ")}`,
    f.min_price && `at least $${f.min_price.toLocaleString()}`,
    f.max_price && `up to $${f.max_price.toLocaleString()}`,
    f.min_bedrooms != null && (f.min_bedrooms === 0 ? "studio" : `${f.min_bedrooms}+ bedrooms`),
    f.cooking_allowed && "cooking allowed",
    f.aircon && "aircon",
    f.owner_staying === false && "owner not staying",
    f.utilities_included && "utilities included",
    f.move_in && `move in by ${f.move_in}`,
    o.parsed.semantic,
  ].filter((x): x is string => Boolean(x));
}

export default function SearchPanel({ places, profile }: { places: string[]; profile: Profile }) {
  const [q, setQ] = useState("");
  const [out, setOut] = useState<SearchOutcome | null>(null);
  const [filters, setFilters] = useState<ManualFilters>(NO_FILTERS);
  const [showFilters, setShowFilters] = useState(false);
  const [pending, start] = useTransition();
  const run = (text: string, skip = false) => start(async () => setOut(await search(text, skip, filters)));
  const count = activeFilterCount(filters);
  const canSearch = Boolean(q.trim()) || count > 0;

  return (
    <div className="flex flex-col gap-12">
      <div className="max-w-3xl">
        <h1 className="text-[clamp(2.5rem,6.5vw,4.5rem)] font-extrabold leading-[0.98] tracking-tight">
          Search that trusts the description, not the tags
        </h1>
        <ProfileSummary profile={profile} />
        <form onSubmit={(e) => { e.preventDefault(); run(q); }} className="mt-6">
          <label htmlFor="q" className="sr-only">Describe the room you want</label>
          <div className="flex flex-col gap-2 rounded-lg border-2 border-ink bg-surface p-2 sm:flex-row sm:items-center">
            <input id="q" value={q} onChange={(e) => setQ(e.target.value)} maxLength={300} autoComplete="off"
              placeholder="Room near Buona Vista under $1,500, can cook, moving in Feb"
              className="min-w-0 flex-1 bg-transparent px-3 py-3 text-lg placeholder:text-slate/70 focus:outline-none" />
            <button disabled={pending || !canSearch} className="btn h-12 px-6">{pending ? "Searching…" : "Search"}</button>
          </div>
        </form>
        <div className="mt-3 flex items-center gap-4">
          <button type="button" aria-expanded={showFilters} aria-controls="search-filters" onClick={() => setShowFilters((v) => !v)}
            className="inline-flex h-10 items-center gap-2 rounded-md border border-line bg-surface px-4 text-sm font-semibold hover:border-ink">
            Filters
            {count > 0 && <span className="rounded-full bg-ink px-2 text-xs text-paper">{count}</span>}
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true" className={showFilters ? "rotate-180" : ""}><path d="M2 4.5 6 8.5l4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          {count > 0 && <button type="button" onClick={() => setFilters(NO_FILTERS)} className="text-sm font-medium text-slate underline-offset-4 hover:text-ink hover:underline">Clear filters</button>}
        </div>
        {showFilters && <SearchFilters f={filters} set={(patch) => setFilters((f) => ({ ...f, ...patch }))} places={places} />}
        <div className="mt-6">
          <p className="text-sm font-medium text-slate">Try one of these</p>
          <ul className="mt-2 flex flex-col">
            {SAMPLES.map((s) => (
              <li key={s}>
                <button type="button" onClick={() => { setQ(s); run(s); }}
                  className="w-full border-l-2 border-line py-1.5 pl-3 text-left hover:border-mark hover:bg-surface hover:underline">{s}</button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div aria-live="polite">
        {pending && <PageLoading label="Reading descriptions" />}
        {!pending && out?.kind === "error" && <p role="alert" className="font-medium text-flag">{out.message}</p>}
        {!pending && out?.kind === "followup" && (
          <div className="max-w-xl rounded-md border border-line border-l-4 border-l-mark bg-surface p-5">
            <p className="text-lg font-semibold">{out.question}</p>
            <p className="mt-1 text-sm text-slate">Add the answer to your search above or pick filters, or search without it.</p>
            <button onClick={() => run(q, true)} className="btn-quiet mt-4 h-10">Search anyway</button>
          </div>
        )}
        {!pending && out?.kind === "results" && (
          <section aria-label="Results">
            <h2 className="text-2xl font-bold tracking-tight">
              {out.results.length ? `${out.results.length} listing${out.results.length === 1 ? "" : "s"} found` : "No listings match"}
            </h2>
            {understood(out).length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-2" aria-label="What we searched for">
                {understood(out).map((u) => <li key={u} className="rounded-full bg-ink px-3 py-1 text-sm text-paper">{u}</li>)}
              </ul>
            )}
            {!out.results.length && <p className="mt-3 max-w-md text-slate">Try a higher budget or a wider area.</p>}
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {out.results.map((r) => (
                <div key={r.listing.id} className="flex flex-col gap-2">
                  <ListingCard l={r.listing} why={r.why} />
                  {r.notes.map((n) => <p key={n} className="px-1 text-sm text-slate">{n}</p>)}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
