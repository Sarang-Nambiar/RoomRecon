import "server-only";
import seed from "@/seed/listings.json";

// Deterministic parser for the hard parts of a search: budget, area/MRT, room type, house rules, move-in.
// Runs in well under a millisecond. Anything it doesn't consume is left for the LLM as "soft" preferences.

export type HardFilters = {
  max_price: number | null; min_price: number | null;
  area: string[] | null;
  room_type: "whole_unit" | "master_room" | "common_room" | null;
  cooking_allowed: boolean | null; owner_staying: boolean | null; aircon: boolean | null;
  utilities_included: boolean | null; visitors_allowed: boolean | null;
  move_in: string | null; // YYYY-MM-DD
  min_bedrooms: number | null; // 0 = studio
};

// Place names come from the seed data the database was built from, longest first so "Bukit Batok" beats "Batok".
const PLACES = [...new Set((seed as { area: string; mrt: string | null }[]).flatMap((l) => [l.area, l.mrt]).filter((p): p is string => Boolean(p)))]
  .sort((a, b) => b.length - a.length);

// Every place a listing can be searched by, for the filter picker.
export const placeNames = () => [...PLACES].sort((a, b) => a.localeCompare(b));

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const MONTH_RE = "(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)";

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const money = (n: string, k?: string) => Math.round(parseFloat(n.replace(/,/g, "")) * (k ? 1000 : 1));
const iso = (d: Date) => d.toISOString().slice(0, 10);

// Words that carry no preference once the hard filters are taken out.
const FILLER = new Set(
  ("a an the and or in at near nearby around close to by for with within of on i im i'm am looking look want need find " +
    "me my looking for please room rooms unit flat place rent rental mrt station sgd per month mo pm months year years " +
    "lease budget max min moving move start starting from available can is it be that this some any").split(" "),
);

export function parseHard(input: string, today = new Date()): { filters: HardFilters; residual: string } {
  let text = ` ${input.toLowerCase()} `;
  const take = (re: RegExp) => {
    const m = text.match(re);
    if (m) text = text.replace(m[0], " ");
    return m;
  };
  const f: HardFilters = {
    max_price: null, min_price: null, area: null, room_type: null, cooking_allowed: null, owner_staying: null,
    aircon: null, utilities_included: null, visitors_allowed: null, move_in: null, min_bedrooms: null,
  };

  // Budget: ranges first, then upper and lower bounds, then a bare dollar amount as a ceiling.
  const num = String.raw`\$?\s*(\d[\d,]*(?:\.\d+)?)\s*(k)?\b`;
  let m = take(new RegExp(String.raw`(?:between\s+)?\$\s*(\d[\d,]*(?:\.\d+)?)\s*(k)?\s*(?:-|–|to|and)\s*${num}`));
  if (m) { f.min_price = money(m[1], m[2]); f.max_price = money(m[3], m[4]); }
  if ((m = take(new RegExp(String.raw`(?:under|below|less than|max(?:imum)?|up to|within|at most|<=?|≤|budget(?: of| is)?)\s*${num}`)))) f.max_price = money(m[1], m[2]);
  if ((m = take(new RegExp(String.raw`(?:above|over|more than|min(?:imum)?|at least|>=?|≥)\s*${num}`)))) f.min_price = money(m[1], m[2]);
  if (f.max_price == null && f.min_price == null && (m = take(/\$\s*(\d[\d,]*(?:\.\d+)?)\s*(k)?\b/))) f.max_price = money(m[1], m[2]);

  // Area / MRT: every known place mentioned.
  const areas: string[] = [];
  for (const p of PLACES) if (take(new RegExp(`\\b${escape(p.toLowerCase())}\\b`))) areas.push(p);
  f.area = areas.length ? areas : null;

  // Bedrooms in the unit: "2 bedroom", "3BR", "studio". Same wording the seed extraction recognises.
  if ((m = take(/\b(\d+)\s*-?\s*(?:bedrooms?|br)\b/))) f.min_bedrooms = Number(m[1]);
  else if (take(/\bstudio\b/)) f.min_bedrooms = 0;

  // Room type.
  if (take(/\b(?:whole|entire)\s+(?:unit|flat|apartment|house)\b/)) f.room_type = "whole_unit";
  else if (take(/\bmaster\s*(?:bed)?(?:room)?\b/)) f.room_type = "master_room";
  else if (take(/\bcommon\s*(?:bed)?room\b/)) f.room_type = "common_room";

  // House rules: only the "yes, I need this" direction, matching how the search used to filter.
  // "no cooking" / "no aircon" are consumed without setting a filter, so the positive patterns below can't misread them.
  take(/\b(?:no|without|not)\s+(?:cooking|cook)\b/);
  take(/\b(?:no|without)\s+(?:air[\s-]?con|a\/c)\b/);
  if (take(/\b(?:can|able to|allowed to|allow(?:s|ed)?)\s+cook(?:ing)?\b|\bcooking(?:\s+(?:allowed|ok|okay|fine))?\b/)) f.cooking_allowed = true;
  if (take(/\b(?:air[\s-]?con(?:ditioning|ditioned)?|a\/c)\b/)) f.aircon = true;
  if (take(/\b(?:no|without)\s+(?:owner|landlord)(?:\s+staying)?\b|\b(?:owner|landlord)\s+not\s+staying\b/)) f.owner_staying = false;
  if (take(/\butilities\s+(?:incl(?:uded|\.)?)\b|\binc(?:l|luding|l\.)?\s+utilities\b|\b(?:bills|pub)\s+included\b/)) f.utilities_included = true;
  if (take(/\bvisitors?\s+(?:allowed|ok|okay|welcome)\b/)) f.visitors_allowed = true;

  // Move-in: "now", or a month (optionally with a day) after a move-in cue, or "<day> <month>".
  if (take(/\b(?:move in|moving in|available)?\s*(?:now|immediately|asap)\b/)) f.move_in = iso(today);
  else {
    const cue = String.raw`(?:move[\s-]?in|moving(?:\s+in)?|from|in|by|start(?:ing)?|available)\s+(?:early\s+|mid\s+|end\s+)?`;
    m = take(new RegExp(String.raw`${cue}(\d{1,2})(?:st|nd|rd|th)?\s+${MONTH_RE}\b`))
      ?? take(new RegExp(String.raw`${cue}${MONTH_RE}(?:\s+(\d{1,2})(?:st|nd|rd|th)?)?\b`))
      ?? take(new RegExp(String.raw`\b(\d{1,2})(?:st|nd|rd|th)?\s+${MONTH_RE}\b`));
    if (m) {
      const [a, b] = [m[1], m[2]];
      const monthWord = /\d/.test(a) ? b : a;
      const day = Number(/\d/.test(a) ? a : b) || 1;
      const month = MONTHS.indexOf(monthWord.slice(0, 3));
      // The next occurrence of that date; this month counts as "now".
      let year = today.getUTCFullYear();
      if (month < today.getUTCMonth()) year += 1;
      const d = new Date(Date.UTC(year, month, day));
      f.move_in = iso(d < today ? today : d);
    }
  }

  // HDB "4-room" counts the living room, so it says nothing reliable about bedrooms.
  take(/\b\d\s*-?\s*room\b/);

  // Lease lengths aren't filtered on; drop them so they don't look like soft preferences.
  take(/\b\d{1,2}\s*(?:-|\s)?\s*(?:months?|mths?|years?|yrs?)(?:\s+lease)?\b/);

  const residual = text
    .replace(/[^a-z'\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w && !FILLER.has(w))
    .join(" ");
  return { filters: f, residual };
}
