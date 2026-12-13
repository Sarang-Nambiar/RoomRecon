import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { HighlightedDescription, Station, Tags } from "@/components/Evidence";
import { MismatchBadge } from "@/components/ListingCard";
import PageLoading from "@/components/PageLoading";
import { createClient } from "@/lib/supabase/server";
import { LISTING_COLUMNS, type Listing } from "@/lib/types";

const LABELS: Record<string, string> = {
  room_type: "Room type", whole_unit: "Whole unit", cooking_allowed: "Cooking allowed", owner_staying: "Owner staying",
  aircon: "Aircon", utilities_included: "Utilities included", visitors_allowed: "Visitors allowed",
  gender_preference: "Gender preference", nationality_preference: "Nationality preference",
  bedrooms: "Bedrooms in the unit", min_lease_months: "Min lease (months)", earliest_move_in: "Earliest move-in",
};
const show = (v: unknown, k?: string) =>
  typeof v === "boolean" ? (v ? "Yes" : "No") : k === "bedrooms" && v === 0 ? "Studio" : String(v).replace("_", " ");
const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

async function Detail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("listings").select(`${LISTING_COLUMNS},agents(*)`).eq("id", id).maybeSingle();
  if (!data) notFound();
  const l = data as unknown as Listing;
  const agent = l.agents;
  return (
    <>
      <Link href="/search" className="text-sm font-medium text-slate hover:text-ink hover:underline">Back to search</Link>
      <header className="mt-4 flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <div className="max-w-3xl">
          <h1 className="text-[clamp(2rem,5vw,3.5rem)] font-extrabold leading-[1.02] tracking-tight">{l.title}</h1>
          <div className="mt-3"><Station area={l.area} mrt={l.mrt} /></div>
        </div>
        <p className="text-4xl font-extrabold tabular-nums">${l.price.toLocaleString()}<span className="text-lg font-normal text-slate">/mo</span></p>
      </header>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-16">
        <div className="flex flex-col gap-10">
          {l.mismatches.length > 0 && (
            <div className="flex flex-col gap-3">{l.mismatches.map((m) => <MismatchBadge key={m.attr + m.tagged} m={m} />)}</div>
          )}

          <section>
            <h2 className="text-xl font-bold">Description</h2>
            <p className="mt-3 max-w-prose whitespace-pre-line font-serif text-xl leading-relaxed">
              <HighlightedDescription text={l.description} evidence={Object.values(l.derived).map((a) => a?.evidence)} />
            </p>
            <div className="mt-4"><Tags l={l} /></div>
          </section>

          <section>
            <h2 className="text-xl font-bold">What the description says</h2>
            <dl className="mt-3 border-t border-line">
              {Object.entries(LABELS).map(([k, label]) => {
                const a = l.derived[k];
                return (
                  <div key={k} className="grid gap-x-6 gap-y-1 border-b border-line py-3 sm:grid-cols-[200px_1fr]">
                    <dt className="text-slate">{label}</dt>
                    <dd>
                      {a?.value == null ? <span className="text-slate">Not stated</span> : <b className="font-semibold capitalize">{show(a.value, k)}</b>}
                      {a?.evidence && <span className="mt-0.5 block font-serif italic text-slate">“{a.evidence}”</span>}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </section>
        </div>

        <aside className="h-fit rounded-md border border-line bg-surface p-5 lg:sticky lg:top-20">
          <h2 className="text-sm font-medium text-slate">Listed by</h2>
          {agent && (
            <div className="mt-3 flex items-center gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ink font-semibold text-paper" aria-hidden="true">{initials(agent.name)}</span>
              <div>
                <p className="font-semibold leading-tight">{agent.name}</p>
                <p className="text-sm text-slate">{agent.agency}</p>
              </div>
            </div>
          )}
          {/* TODO(step 6): "Request viewing" button starts the proxy-agent conversation. */}
          <button disabled className="btn mt-5 w-full">Request viewing (soon)</button>
        </aside>
      </div>
    </>
  );
}

export default function ListingPage(props: PageProps<"/listings/[id]">) {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10">
      <Suspense fallback={<PageLoading />}><Detail params={props.params} /></Suspense>
    </main>
  );
}
