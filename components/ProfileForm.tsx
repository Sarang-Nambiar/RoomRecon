"use client";

import { useActionState } from "react";
import { saveProfile } from "@/app/actions/profile";
import { GENDERS, PASS_TYPES, type Profile } from "@/lib/types";

const input = "rounded-lg border border-zinc-300 px-3 py-2";

export default function ProfileForm({ profile, readOnly }: { profile: Profile | null; readOnly?: boolean }) {
  const [state, action, pending] = useActionState(saveProfile, undefined);
  return (
    <form action={action} className="flex max-w-md flex-col gap-3">
      <fieldset disabled={readOnly} className="flex flex-col gap-3">
        <label className="flex flex-col gap-1 text-sm">Name<input name="name" required defaultValue={profile?.name ?? ""} className={input} /></label>
        <label className="flex flex-col gap-1 text-sm">Number of pax<input name="pax" type="number" min={1} max={10} required defaultValue={profile?.pax ?? 1} className={input} /></label>
        <label className="flex flex-col gap-1 text-sm">Gender
          <select name="gender" defaultValue={profile?.gender ?? GENDERS[0]} className={input}>{GENDERS.map((g) => <option key={g}>{g}</option>)}</select>
        </label>
        <label className="flex flex-col gap-1 text-sm">Nationality<input name="nationality" required defaultValue={profile?.nationality ?? ""} className={input} /></label>
        <label className="flex flex-col gap-1 text-sm">Occupation<input name="occupation" required defaultValue={profile?.occupation ?? ""} className={input} /></label>
        <label className="flex flex-col gap-1 text-sm">Work pass type
          <select name="pass_type" defaultValue={profile?.pass_type ?? PASS_TYPES[0]} className={input}>{PASS_TYPES.map((p) => <option key={p}>{p}</option>)}</select>
        </label>
      </fieldset>
      {readOnly && <p className="text-sm text-zinc-500">The shared demo profile is read-only.</p>}
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state?.saved && <p className="text-sm text-emerald-700">Saved.</p>}
      {!readOnly && <button disabled={pending} className="rounded-lg bg-zinc-900 px-3 py-2 text-white disabled:opacity-50">{pending ? "Saving…" : "Save profile"}</button>}
    </form>
  );
}
