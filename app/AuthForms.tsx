"use client";

import { useActionState } from "react";
import { signIn, signUp, type AuthState } from "@/app/actions/auth";

function Form({ title, action, cta }: { title: string; action: (s: AuthState, f: FormData) => Promise<AuthState>; cta: string }) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form action={formAction} className="flex flex-1 flex-col gap-3 rounded-xl border border-zinc-200 p-5">
      <h2 className="font-semibold">{title}</h2>
      <input name="email" type="email" required placeholder="Email" className="rounded-lg border border-zinc-300 px-3 py-2" />
      <input name="password" type="password" required minLength={6} placeholder="Password" className="rounded-lg border border-zinc-300 px-3 py-2" />
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      <button disabled={pending} className="rounded-lg bg-zinc-900 px-3 py-2 text-white disabled:opacity-50">{pending ? "…" : cta}</button>
    </form>
  );
}

export default function AuthForms() {
  return (
    <div className="flex w-full flex-col gap-4 sm:flex-row">
      <Form title="Sign in" action={signIn} cta="Sign in" />
      <Form title="Create account" action={signUp} cta="Sign up" />
    </div>
  );
}
