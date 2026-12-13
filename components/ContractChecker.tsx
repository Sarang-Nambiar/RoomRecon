"use client";

import { useRef, useState } from "react";
import PageLoading from "@/components/PageLoading";
import type { Analysis } from "@/lib/contracts";
import { SAMPLES } from "@/lib/sample-contracts";

type Done = { ok: true; analysis: Analysis; masking: { counts: Record<string, number>; total: number }; maskedText: string; truncated: boolean };
type Outcome = Done | { ok: false; error: string };
type Clause = Analysis["clauses"][number];

const RATING = {
  unusual: { label: "Unusual", text: "text-flag", note: "Unfair or against common practice" },
  check: { label: "Check", text: "text-warn", note: "Confirm or negotiate" },
  normal: { label: "Normal", text: "text-ok", note: "Standard and fair" },
} as const;

// Rating is carried by shape and word as well as color.
function Mark({ rating }: { rating: Clause["rating"] }) {
  const c = "currentColor";
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="shrink-0">
      {rating === "normal" && <circle cx="8" cy="8" r="7" fill={c} />}
      {rating === "check" && <path d="M8 1.5 15 14H1z" fill={c} />}
      {rating === "unusual" && <rect x="1.5" y="1.5" width="13" height="13" fill={c} />}
    </svg>
  );
}

function ClauseItem({ c }: { c: Clause }) {
  const r = RATING[c.rating];
  return (
    <li className="border-t border-line py-4">
      <p className={`flex items-center gap-2 text-sm font-semibold ${r.text}`}><Mark rating={c.rating} />{r.label}</p>
      <h3 className="mt-1 text-lg font-semibold leading-snug">{c.title}</h3>
      {c.excerpt && (
        <p className="mt-2 max-w-prose font-serif text-lg italic leading-snug">
          {c.rating === "normal" ? <>“{c.excerpt}”</> : <mark className="quote-mark">“{c.excerpt}”</mark>}
        </p>
      )}
      <p className="mt-2 max-w-prose">{c.explanation}</p>
    </li>
  );
}

function MaskedText({ text }: { text: string }) {
  const parts = text.split(/(\[[A-Z_]+_\d+\])/g);
  return (
    <pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded-md border border-line bg-surface p-4 font-serif text-base leading-relaxed">
      {parts.map((p, i) => (i % 2 ? <span key={i} className="rounded bg-ink px-1 font-sans text-xs text-paper">{p}</span> : p))}
    </pre>
  );
}

function Results({ r }: { r: Done }) {
  const { analysis: a, masking } = r;
  const risky = a.clauses.filter((c) => c.rating !== "normal").sort((x, y) => (x.rating === "unusual" ? 0 : 1) - (y.rating === "unusual" ? 0 : 1));
  const normal = a.clauses.filter((c) => c.rating === "normal");
  const count = (k: Clause["rating"]) => a.clauses.filter((c) => c.rating === k).length;
  const rows: [string, string][] = [["Rent", a.summary.rent], ["Deposit", a.summary.deposit], ["Lease term", a.summary.lease_term]];
  return (
    <div className="flex flex-col gap-12">
      <section aria-labelledby="summary">
        <h2 id="summary" className="text-2xl font-bold tracking-tight">
          {count("unusual")} unusual, {count("check")} to check, {count("normal")} normal
        </h2>
        {a.summary.overview && <p className="mt-2 max-w-prose text-lg text-slate">{a.summary.overview}</p>}
        <dl className="mt-5 border-t border-line">
          {rows.map(([k, v]) => v && (
            <div key={k} className="grid gap-x-6 border-b border-line py-3 sm:grid-cols-[160px_1fr]"><dt className="text-slate">{k}</dt><dd className="font-semibold">{v}</dd></div>
          ))}
          {a.summary.key_dates.filter((d) => d.label || d.date).map((d) => (
            <div key={d.label + d.date} className="grid gap-x-6 border-b border-line py-3 sm:grid-cols-[160px_1fr]"><dt className="text-slate">{d.label}</dt><dd className="font-semibold">{d.date}</dd></div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="clauses">
        <h2 id="clauses" className="text-2xl font-bold tracking-tight">Clauses to look at</h2>
        {risky.length ? <ul className="mt-3 border-b border-line">{risky.map((c, i) => <ClauseItem key={i} c={c} />)}</ul>
          : <p className="mt-3 text-slate">Nothing unusual found. Read the normal clauses below before you sign.</p>}
        {normal.length > 0 && (
          <details className="mt-6">
            <summary className="cursor-pointer font-semibold hover:underline">Normal clauses ({normal.length})</summary>
            <ul className="mt-2 border-b border-line">{normal.map((c, i) => <ClauseItem key={i} c={c} />)}</ul>
          </details>
        )}
      </section>

      <section aria-labelledby="masked" className="max-w-3xl">
        <h2 id="masked" className="text-2xl font-bold tracking-tight">What we hid first</h2>
        <p className="mt-2 text-slate">
          {masking.total
            ? <>Before analysis we replaced {masking.total} personal detail{masking.total === 1 ? "" : "s"}: {Object.entries(masking.counts).map(([k, n]) => `${n} ${k.toLowerCase()}`).join(", ")}. Only the masked text was sent to the model.</>
            : "We found no personal details to hide. Only the text below was sent to the model."}
        </p>
        <details className="mt-4">
          <summary className="cursor-pointer font-semibold hover:underline">See the text we analysed</summary>
          <div className="mt-3"><MaskedText text={r.maskedText} /></div>
        </details>
        {r.truncated && <p className="mt-3 text-sm font-medium text-warn">This contract is long, so only the first part was analysed.</p>}
      </section>

      <p className="max-w-prose border-l-4 border-ink pl-4 font-medium">Not legal advice. Use this to know what to ask about, and get a lawyer to review anything you&apos;re unsure of.</p>
    </div>
  );
}

export default function ContractChecker() {
  const [out, setOut] = useState<Outcome | null>(null);
  const [pending, setPending] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  async function submit(body: FormData) {
    setPending(true);
    setOut(null);
    try {
      const res = await fetch("/api/contracts", { method: "POST", body });
      setOut((await res.json()) as Outcome);
    } catch {
      setOut({ ok: false, error: "We couldn't reach the server. Check your connection and try again." });
    } finally {
      setPending(false);
      queueMicrotask(() => resultRef.current?.focus());
    }
  }

  return (
    <div className="flex flex-col gap-12">
      <div className="max-w-3xl">
        <h1 className="text-[clamp(2.5rem,6.5vw,4.5rem)] font-extrabold leading-[0.98] tracking-tight">Read the contract before you sign it</h1>
        <p className="mt-5 max-w-xl text-lg text-slate">Upload a letter of intent or tenancy agreement. We hide your personal details, then rate each clause in plain English.</p>

        <form onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); if ((f.get("file") as File)?.size) submit(f); }} className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="field flex cursor-pointer items-center text-slate has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink sm:flex-1">
            <span className="sr-only">Contract PDF</span>
            <input name="file" type="file" accept="application/pdf" required className="w-full text-sm file:mr-3 file:border-0 file:bg-transparent file:font-semibold file:text-ink focus:outline-none" />
          </label>
          <button disabled={pending} className="btn">{pending ? "Checking…" : "Check contract"}</button>
        </form>
        <p className="mt-2 text-sm text-slate">PDF with selectable text, up to 4 MB.</p>

        <div className="mt-8">
          <p className="text-sm font-medium text-slate">Or try a sample</p>
          <ul className="mt-2 flex flex-col">
            {SAMPLES.map((s) => (
              <li key={s.id}>
                <button type="button" disabled={pending} onClick={() => { const f = new FormData(); f.set("sample", s.id); submit(f); }}
                  className="w-full border-l-2 border-line py-1.5 pl-3 text-left hover:border-mark hover:bg-surface disabled:opacity-50">
                  <span className="font-semibold">{s.title}</span>
                  <span className="block text-sm text-slate">{s.blurb}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div ref={resultRef} tabIndex={-1} aria-live="polite" className="focus:outline-none">
        {pending && <PageLoading label="Reading your contract, this can take up to a minute" />}
        {!pending && out && !out.ok && <p role="alert" className="max-w-xl font-medium text-flag">{out.error}</p>}
        {!pending && out?.ok && <Results r={out} />}
      </div>
    </div>
  );
}
