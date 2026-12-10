import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

// Current user + profile (null when signed out). RLS limits profiles to the caller.
export async function getSession() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { supabase, user: null, profile: null as Profile | null };
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", data.user.id).maybeSingle();
  return { supabase, user: data.user, profile: (profile as Profile | null) };
}
