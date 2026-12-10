"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AuthState = { error?: string } | undefined;

export async function signUp(_: AuthState, form: FormData): Promise<AuthState> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: String(form.get("email") ?? ""),
    password: String(form.get("password") ?? ""),
  });
  if (error) return { error: error.message };
  redirect("/onboarding");
}

export async function signIn(_: AuthState, form: FormData): Promise<AuthState> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(form.get("email") ?? ""),
    password: String(form.get("password") ?? ""),
  });
  if (error) return { error: error.message };
  redirect("/search");
}

// "Continue as demo user": a private anonymous session per voter (profile is
// cloned from the demo template by a DB trigger). If anonymous sign-ins are
// rate limited or disabled, fall back to the shared demo account.
export async function demoSignIn() {
  const supabase = await createClient();
  const anon = await supabase.auth.signInAnonymously();
  if (anon.error) {
    const email = process.env.DEMO_EMAIL;
    const password = process.env.DEMO_PASSWORD;
    if (!email || !password) throw new Error("Demo sign-in unavailable: anonymous sign-in failed and DEMO_EMAIL/DEMO_PASSWORD are not set.");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(`Demo sign-in failed: ${error.message}`);
  }
  redirect("/search");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
