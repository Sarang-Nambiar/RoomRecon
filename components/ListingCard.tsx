import Link from "next/link";
import type { Listing } from "@/lib/types";

export function MismatchBadge({ m }: { m: Listing["mismatches"][number] }) {
  return (
    <div className="rounded-lg border border-amber-300 bg-amber-50 p-2 text-xs text-amber-900">
      <b>⚠ Tag mismatch:</b> tagged <i>{m.tagged}</i>, but the description says <i>{m.actual}</i>
      {m.evidence && <> — “{m.evidence}”</>}
    </div>
  );
}

// Green header normally; black when a tag contradicts the description.
export const headerTone = (l: Listing) => (l.mismatches.length ? "bg-zinc-900" : "bg-emerald-700");

export default function ListingCard({ l, why }: { l: Listing; why?: { label: string; evidence: string | null }[] }) {
  return (
    <Link href={`/listings/${l.id}`} className="flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white transition hover:shadow-md">
      <div className={`flex items-start justify-between gap-3 px-4 py-3 text-white ${headerTone(l)}`}>
        <h3 className="font-semibold leading-tight">{l.title}</h3>
        <span className="whitespace-nowrap font-bold">${l.price.toLocaleString()}<span className="text-xs font-normal opacity-80">/mo</span></span>
      </div>
      <div className="flex flex-col gap-2 p-4">
      <p className="text-sm text-zinc-600">{l.area}{l.mrt ? ` · ${l.mrt} MRT` : ""}</p>
      <div className="flex flex-wrap gap-1">
        {l.tags.map((t) => <span key={t} className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-700">{t}</span>)}
      </div>
      {why?.map((w) => (
        <p key={w.label} className="text-xs text-emerald-800">✓ {w.label}{w.evidence && <span className="text-zinc-500"> — “{w.evidence}”</span>}</p>
      ))}
      {l.mismatches.map((m) => <MismatchBadge key={m.attr + m.tagged} m={m} />)}
      </div>
    </Link>
  );
}
