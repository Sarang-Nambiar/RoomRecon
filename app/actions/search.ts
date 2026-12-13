"use server";

import { getSession } from "@/lib/session";
import { activeFilterCount, type ManualFilters } from "@/lib/filters";
import { ManualSchema, parseQuery, runSearch, type ParsedQuery, type Result } from "@/lib/search";

export type SearchOutcome =
  | { kind: "followup"; question: string }
  | { kind: "results"; parsed: ParsedQuery; results: Result[] }
  | { kind: "error"; message: string };

// Best-effort per-user throttle (resets on cold start). TODO(decide): DB-backed limit if abused.
const recent = new Map<string, number[]>();

export async function search(query: string, skipFollowUp = false, filters?: ManualFilters): Promise<SearchOutcome> {
  const text = query.trim().slice(0, 300);
  const parsedManual = ManualSchema.safeParse(filters ?? {});
  if (!parsedManual.success) return { kind: "error", message: "Those filters weren't valid. Reset them and try again." };
  const manual = parsedManual.data;
  if (!text && activeFilterCount(manual) === 0) return { kind: "error", message: "Type what you're looking for, or pick a filter." };
  const { supabase, user } = await getSession();
  if (!user) return { kind: "error", message: "Please sign in." };

  const now = Date.now();
  const hits = (recent.get(user.id) ?? []).filter((t) => now - t < 60_000);
  if (hits.length >= 10) return { kind: "error", message: "Too many searches, wait a minute." };
  recent.set(user.id, [...hits, now]);

  try {
    const parsed = parseQuery(text, manual);
    if (parsed.follow_up && !skipFollowUp) return { kind: "followup", question: parsed.follow_up };
    return { kind: "results", ...(await runSearch(supabase, text, parsed)) };
  } catch (e) {
    console.error("search failed", e);
    return { kind: "error", message: "Search failed. Please try again." };
  }
}
