import { LINES, stationLines } from "@/lib/mrt";
import type { Listing } from "@/lib/types";

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Renders the description with every evidence quote that appears verbatim marked up as highlighted text. */
export function HighlightedDescription({ text, evidence }: { text: string; evidence: (string | null | undefined)[] }) {
  const quotes = [...new Set(evidence.filter((e): e is string => Boolean(e?.trim())).map((e) => e.trim()))].sort((a, b) => b.length - a.length);
  if (!quotes.length) return <>{text}</>;
  const parts = text.split(new RegExp(`(${quotes.map(escape).join("|")})`, "gi"));
  return (
    <>
      {parts.map((p, i) => (i % 2 ? <mark key={i} className="quote-mark">{p}</mark> : p))}
    </>
  );
}

/** A tag the description contradicts is struck through; the others are plain. */
export function Tags({ l }: { l: Listing }) {
  const contradicted = (t: string) => l.mismatches.some((m) => m.tagged.toLowerCase() === t.toLowerCase());
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Agent tags">
      {l.tags.map((t) =>
        contradicted(t) ? (
          <li key={t} className="rounded-full border border-flag/40 px-2.5 py-0.5 text-xs text-flag"><s>{t}</s></li>
        ) : (
          <li key={t} className="rounded-full border border-line px-2.5 py-0.5 text-xs text-slate">{t}</li>
        ),
      )}
    </ul>
  );
}

export function Station({ area, mrt }: { area: string; mrt: string | null }) {
  const lines = stationLines(mrt);
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm text-slate">
      <span>{area}</span>
      {mrt && (
        <span className="inline-flex items-center gap-1.5">
          {/* One filled circle per line serving the station, in the line's color. */}
          <span className="inline-flex gap-0.5" role="img" aria-label={lines.length ? lines.map((c) => LINES[c].name).join(" and ") : "MRT station"}>
            {lines.length ? lines.map((c) => (
              <svg key={c} width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><title>{LINES[c].name}</title><circle cx="7" cy="7" r="6" fill={LINES[c].color} /></svg>
            )) : (
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="5.25" fill="var(--color-surface)" stroke="currentColor" strokeWidth="2" /></svg>
            )}
          </span>
          {mrt} MRT
        </span>
      )}
    </p>
  );
}
