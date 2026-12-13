import Link from "next/link";
import type { Listing } from "@/lib/types";
import { Station, Tags } from "@/components/Evidence";

export function MismatchBadge({ m }: { m: Listing["mismatches"][number] }) {
  return (
    <div className="rounded-md border border-flag/40 bg-surface p-3 text-sm">
      <p className="font-semibold text-flag">The tag contradicts the description</p>
      <p className="mt-1">
        Tagged <s className="text-flag">{m.tagged}</s>, but the description says <b>{m.actual}</b>.
      </p>
      {m.evidence && <p className="mt-2 font-serif text-base italic leading-snug"><mark className="quote-mark">“{m.evidence}”</mark></p>}
    </div>
  );
}

export default function ListingCard({ l, why }: { l: Listing; why?: { label: string; evidence: string | null }[] }) {
  return (
    <Link href={`/listings/${l.id}`} className="flex h-full flex-col gap-3 rounded-md border border-line bg-surface p-5 hover:border-ink">
      <div className="flex items-start justify-between gap-4">
        <h3 className="text-lg font-semibold leading-snug">{l.title}</h3>
        <p className="whitespace-nowrap text-xl font-bold tabular-nums">${l.price.toLocaleString()}<span className="text-sm font-normal text-slate">/mo</span></p>
      </div>
      <Station area={l.area} mrt={l.mrt} />
      <Tags l={l} />
      {!!why?.length && (
        <ul className="flex flex-col gap-1.5 border-t border-line pt-3 text-sm">
          {why.map((w) => (
            <li key={w.label} className="flex gap-2">
              <svg className="mt-1 shrink-0 text-ok" width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M2.5 7.5l3 3 6-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              <span>
                <span className="font-medium">{w.label}</span>
                {w.evidence && <span className="block font-serif italic text-slate">“{w.evidence}”</span>}
              </span>
            </li>
          ))}
        </ul>
      )}
      {l.mismatches.map((m) => <MismatchBadge key={m.attr + m.tagged} m={m} />)}
    </Link>
  );
}
