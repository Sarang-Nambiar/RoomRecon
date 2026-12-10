"use server";

import { getSession } from "@/lib/session";
import { parseQuery, runSearch, type ParsedQuery, type Result } from "@/lib/search";

export type SearchOutcome =
  | { kind: "followup"; question: string }
  | { kind: "results"; parsed: ParsedQuery; results: Result[] }
  | { kind: "error"; message: string };

// Best-effort per-user throttle (resets on cold start). TODO(decide): DB-backed limit if abused.
const recent = new Map<string, number[]>();

export async function search(query: string, skipFollowUp = false): Promise<SearchOutcome> {
  const text = query.trim().slice(0, 300);
  if (!text) return { kind: "error", message: "Type what you're looking for." };
  const { supabase, user } = await getSession();
  if (!user) return { kind: "error", message: "Please sign in." };

  const now = Date.now();
  const hits = (recent.get(user.id) ?? []).filter((t) => now - t < 60_000);
  if (hits.length >= 10) return { kind: "error", message: "Too many searches, wait a minute." };
  recent.set(user.id, [...hits, now]);

  try {
    const parsed = await parseQuery(text);
    if (parsed.follow_up && !skipFollowUp) return { kind: "followup", question: parsed.follow_up };
    return { kind: "results", parsed, results: await runSearch(supabase, parsed) };
  } catch (e) {
    console.error("search failed", e);
    return { kind: "error", message: "Search failed. Please try again." };
  }
}
