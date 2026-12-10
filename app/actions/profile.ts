"use server";

import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { GENDERS, PASS_TYPES } from "@/lib/types";

export type ProfileState = { error?: string; saved?: boolean } | undefined;

export async function saveProfile(_: ProfileState, form: FormData): Promise<ProfileState> {
  const { supabase, user, profile } = await getSession();
  if (!user) redirect("/");
  // The shared fallback demo account is read-only (anonymous demo users edit their own copy).
  if (profile?.is_demo && !user.is_anonymous) return { error: "The shared demo profile can't be edited." };

  const name = String(form.get("name") ?? "").trim().slice(0, 80);
  const pax = Number(form.get("pax"));
  const gender = String(form.get("gender") ?? "");
  const nationality = String(form.get("nationality") ?? "").trim().slice(0, 60);
  const occupation = String(form.get("occupation") ?? "").trim().slice(0, 80);
  const pass_type = String(form.get("pass_type") ?? "");
  if (!name || !nationality || !occupation) return { error: "Please fill in all fields." };
  if (!Number.isInteger(pax) || pax < 1 || pax > 10) return { error: "Pax must be between 1 and 10." };
  if (!GENDERS.includes(gender) || !PASS_TYPES.includes(pass_type)) return { error: "Invalid selection." };

  const { error } = await supabase.from("profiles")
    .update({ name, pax, gender, nationality, occupation, pass_type, onboarded: true }).eq("id", user.id);
  if (error) return { error: error.message };
  if (!profile?.onboarded) redirect("/search");
  return { saved: true };
}
