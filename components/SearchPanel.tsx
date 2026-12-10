"use client";

import { useState, useTransition } from "react";
import { search, type SearchOutcome } from "@/app/actions/search";
import ListingCard from "@/components/ListingCard";

const SAMPLES = [
  "Common room near Buona Vista under $1,500, can cook, aircon, moving in Feb, 12 months",
  "Common room in Clementi under $1,500",
  "Common room in Bukit Batok or Jurong East under $1,000, utilities included, aircon",
];

function describe(o: Extract<SearchOutcome, { kind: "results" }>) {
  const f = o.parsed.filters;
  return [f.room_type?.replace("_", " "), f.area && `near ${f.area.join(" / ")}`, f.max_price && `≤ $${f.max_price}`,
    f.cooking_allowed && "cooking", f.aircon && "aircon", f.owner_staying === false && "no owner staying",
    f.utilities_included && "utilities incl.", f.move_in && `from ${f.move_in}`, o.parsed.semantic].filter(Boolean).join(" · ");
}

export default function SearchPanel() {
  const [q, setQ] = useState("");
  const [out, setOut] = useState<SearchOutcome | null>(null);
  const [pending, start] = useTransition();
  const run = (text: string, skip = false) => start(async () => setOut(await search(text, skip)));

  return (
    <div className="flex flex-col gap-4">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-3 text-center">
        <h1 className="text-3xl font-bold tracking-tight">Search that trusts the description, not the tags</h1>
        <form onSubmit={(e) => { e.preventDefault(); run(q); }} className="flex gap-2">
          <input value={q} onChange={(e) => setQ(e.target.value)} maxLength={300} placeholder="e.g. room near Buona Vista under $1,500, can cook, moving in Feb, 12 months"
            className="flex-1 rounded-xl border border-zinc-300 px-4 py-3 shadow-sm" />
          <button disabled={pending || !q.trim()} className="rounded-xl bg-zinc-900 px-5 py-3 text-white disabled:opacity-50">{pending ? "Searching…" : "Search"}</button>
        </form>
        <div className="flex flex-col gap-1 text-left text-sm">
          <span className="text-zinc-500">Try:</span>
          {SAMPLES.map((s) => (
            <button key={s} type="button" onClick={() => { setQ(s); run(s); }} className="rounded-lg bg-zinc-100 px-3 py-1.5 text-left text-zinc-700 hover:bg-zinc-200">{s}</button>
          ))}
        </div>
      </div>

      {out?.kind === "error" && <p className="text-center text-red-600">{out.message}</p>}
      {out?.kind === "followup" && (
        <div className="mx-auto max-w-2xl rounded-xl border border-zinc-200 bg-zinc-50 p-4">
          <p className="font-medium">{out.question}</p>
          <p className="text-sm text-zinc-500">Add the answer to your search above, or</p>
          <button onClick={() => run(q, true)} className="mt-2 rounded-lg bg-zinc-900 px-3 py-1.5 text-sm text-white">Search anyway</button>
        </div>
      )}
      {out?.kind === "results" && (
        <section>
          <p className="mb-3 text-sm text-zinc-600">{out.results.length} result{out.results.length === 1 ? "" : "s"}{describe(out) && <> for <b>{describe(out)}</b></>}</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {out.results.map((r) => (
              <div key={r.listing.id} className="flex flex-col gap-1">
                <ListingCard l={r.listing} why={r.why} />
                {r.notes.map((n) => <p key={n} className="px-1 text-xs text-zinc-600">ℹ {n}</p>)}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
