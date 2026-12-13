"use client";

import { LINES, stationLines } from "@/lib/mrt";
import type { ManualFilters } from "@/lib/filters";

type Set = (patch: Partial<ManualFilters>) => void;

const num = (v: string) => (v === "" ? null : Math.max(0, Math.floor(Number(v))) || null);

// Native radio inputs, styled as a row of buttons: keyboard and screen reader behaviour comes for free.
function Segmented<T extends string | number | null>({ name, legend, value, options, onChange }: {
  name: string; legend: string; value: T; options: { label: string; value: T }[]; onChange: (v: T) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={String(o.value)} className="relative">
            <input type="radio" name={name} className="peer sr-only" checked={value === o.value} onChange={() => onChange(o.value)} />
            <span className="flex h-10 items-center rounded-md border border-line bg-surface px-4 text-sm font-medium hover:border-ink peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink">{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2.5 py-1">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-5 accent-ink" />
      <span>{label}</span>
    </label>
  );
}

export default function SearchFilters({ f, set, places }: { f: ManualFilters; set: Set; places: string[] }) {
  const toggle = (p: string) => set({ area: f.area.includes(p) ? f.area.filter((x) => x !== p) : [...f.area, p] });
  return (
    <div id="search-filters" className="mt-4 grid gap-x-10 gap-y-6 rounded-lg border border-line bg-surface p-5 sm:grid-cols-2">
      <fieldset>
        <legend className="mb-1.5 text-sm font-medium">Monthly budget</legend>
        <div className="flex items-center gap-2">
          <label className="flex-1"><span className="sr-only">Minimum</span>
            <input type="number" inputMode="numeric" min={0} step={100} placeholder="Min $" value={f.min_price ?? ""} onChange={(e) => set({ min_price: num(e.target.value) })} className="field" />
          </label>
          <span aria-hidden="true" className="text-slate">to</span>
          <label className="flex-1"><span className="sr-only">Maximum</span>
            <input type="number" inputMode="numeric" min={0} step={100} placeholder="Max $" value={f.max_price ?? ""} onChange={(e) => set({ max_price: num(e.target.value) })} className="field" />
          </label>
        </div>
      </fieldset>

      <label className="label">Available by
        <input type="date" value={f.move_in ?? ""} onChange={(e) => set({ move_in: e.target.value || null })} className="field" />
      </label>

      <Segmented name="room_type" legend="Type of unit" value={f.room_type} onChange={(room_type) => set({ room_type })}
        options={[{ label: "Any", value: null }, { label: "Whole unit", value: "whole_unit" }, { label: "Master room", value: "master_room" }, { label: "Common room", value: "common_room" }]} />

      <Segmented name="bedrooms" legend="Bedrooms in the unit" value={f.min_bedrooms} onChange={(min_bedrooms) => set({ min_bedrooms })}
        options={[{ label: "Any", value: null }, { label: "1+", value: 1 }, { label: "2+", value: 2 }, { label: "3+", value: 3 }, { label: "4+", value: 4 }]} />

      <fieldset className="sm:col-span-2">
        <legend className="mb-1.5 text-sm font-medium">MRT station or area{f.area.length > 0 && <span className="font-normal text-slate"> ({f.area.length} selected)</span>}</legend>
        <ul className="flex max-h-44 flex-wrap gap-2 overflow-y-auto p-0.5">
          {places.map((p) => {
            const on = f.area.includes(p);
            return (
              <li key={p}>
                <button type="button" aria-pressed={on} onClick={() => toggle(p)}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-sm ${on ? "border-ink bg-ink text-paper" : "border-line bg-paper hover:border-ink"}`}>
                  {stationLines(p).map((c) => (
                    <svg key={c} width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><title>{LINES[c].name}</title><circle cx="6" cy="6" r="5" fill={LINES[c].color} stroke={on ? "var(--color-paper)" : "none"} strokeWidth="1" /></svg>
                  ))}
                  {p}
                </button>
              </li>
            );
          })}
        </ul>
      </fieldset>

      <fieldset className="sm:col-span-2">
        <legend className="mb-1 text-sm font-medium">Must have</legend>
        <div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          <Check label="Cooking allowed" checked={f.cooking_allowed} onChange={(cooking_allowed) => set({ cooking_allowed })} />
          <Check label="Aircon" checked={f.aircon} onChange={(aircon) => set({ aircon })} />
          <Check label="Owner not staying" checked={f.owner_not_staying} onChange={(owner_not_staying) => set({ owner_not_staying })} />
          <Check label="Utilities included" checked={f.utilities_included} onChange={(utilities_included) => set({ utilities_included })} />
          <Check label="Visitors allowed" checked={f.visitors_allowed} onChange={(visitors_allowed) => set({ visitors_allowed })} />
        </div>
      </fieldset>
    </div>
  );
}
