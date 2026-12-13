"use client";

import { useActionState, useState } from "react";
import { signIn, signUp, type AuthState } from "@/app/actions/auth";

function Form({ action, cta }: { action: (s: AuthState, f: FormData) => Promise<AuthState>; cta: string }) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form action={formAction} className="flex flex-col gap-3">
      <label className="label">Email<input name="email" type="email" required autoComplete="email" className="field" /></label>
      <label className="label">Password<input name="password" type="password" required minLength={6} autoComplete={cta === "Sign in" ? "current-password" : "new-password"} className="field" /></label>
      {state?.error && <p role="alert" className="text-sm font-medium text-flag">{state.error}</p>}
      <button disabled={pending} className="btn-quiet mt-1 self-start">{pending ? "Working…" : cta}</button>
    </form>
  );
}

export default function AuthForms() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const tab = (m: "in" | "up") =>
    `border-b-2 pb-1 text-sm font-semibold ${mode === m ? "border-mark" : "border-transparent text-slate hover:text-ink"}`;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-6" role="group" aria-label="Account">
        <button type="button" aria-pressed={mode === "in"} onClick={() => setMode("in")} className={tab("in")}>Sign in</button>
        <button type="button" aria-pressed={mode === "up"} onClick={() => setMode("up")} className={tab("up")}>Create account</button>
      </div>
      {mode === "in" ? <Form key="in" action={signIn} cta="Sign in" /> : <Form key="up" action={signUp} cta="Create account" />}
    </div>
  );
}
