import { Suspense } from "react";
import { notFound } from "next/navigation";
import { MismatchBadge, headerTone } from "@/components/ListingCard";
import { createClient } from "@/lib/supabase/server";
import { LISTING_COLUMNS, type Listing } from "@/lib/types";

const LABELS: Record<string, string> = {
  room_type: "Room type", whole_unit: "Whole unit", cooking_allowed: "Cooking allowed", owner_staying: "Owner staying",
  aircon: "Aircon", utilities_included: "Utilities included", visitors_allowed: "Visitors allowed",
  gender_preference: "Gender preference", nationality_preference: "Nationality preference",
  min_lease_months: "Min lease (months)", earliest_move_in: "Earliest move-in",
};
const show = (v: unknown) => (typeof v === "boolean" ? (v ? "Yes" : "No") : String(v).replace("_", " "));

async function Detail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("listings").select(`${LISTING_COLUMNS},agents(*)`).eq("id", id).maybeSingle();
  if (!data) notFound();
  const l = data as unknown as Listing;
  const agent = l.agents;
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="flex flex-col gap-4">
        <div className={`rounded-xl px-5 py-6 text-white ${headerTone(l)}`}>
          <h1 className="text-2xl font-bold">{l.title}</h1>
          <p className="mt-1 opacity-90">{l.area}{l.mrt ? ` · ${l.mrt} MRT` : ""} · <b>${l.price.toLocaleString()}/mo</b></p>
        </div>
        <div className="flex flex-wrap gap-1">{l.tags.map((t) => <span key={t} className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs">{t}</span>)}</div>
        {l.mismatches.map((m) => <MismatchBadge key={m.attr + m.tagged} m={m} />)}
        <section>
          <h2 className="mb-1 font-semibold">Description</h2>
          <p className="whitespace-pre-line text-zinc-700">{l.description}</p>
        </section>
        <section>
          <h2 className="mb-2 font-semibold">What the description says</h2>
          <dl className="divide-y divide-zinc-100 rounded-xl border border-zinc-200">
            {Object.entries(LABELS).map(([k, label]) => {
              const a = l.derived[k];
              return (
                <div key={k} className="flex flex-wrap items-baseline justify-between gap-2 px-3 py-2 text-sm">
                  <dt className="text-zinc-500">{label}</dt>
                  <dd className="text-right">
                    {a?.value == null ? <span className="text-zinc-400">Not stated</span> : <b>{show(a.value)}</b>}
                    {a?.evidence && <span className="block text-xs text-zinc-500">“{a.evidence}”</span>}
                  </dd>
                </div>
              );
            })}
          </dl>
        </section>
      </div>
      <aside className="h-fit rounded-xl border border-zinc-200 p-4">
        <h2 className="font-semibold">Agent</h2>
        {agent && <>
          <p className="mt-2">{agent.name}</p>
          <p className="text-sm text-zinc-500">{agent.agency}</p>
        </>}
        {/* TODO(step 6): "Request viewing" button starts the proxy-agent conversation. */}
        <button disabled className="mt-4 w-full rounded-lg bg-zinc-900 px-3 py-2 text-white opacity-50">Request viewing (soon)</button>
      </aside>
    </div>
  );
}

export default function ListingPage(props: PageProps<"/listings/[id]">) {
  return (
    <main className="mx-auto w-full max-w-6xl p-4">
      <Suspense fallback={<p className="text-zinc-500">Loading…</p>}><Detail params={props.params} /></Suspense>
    </main>
  );
}
