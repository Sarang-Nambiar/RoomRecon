"use client";

import { useActionState } from "react";
import { saveProfile } from "@/app/actions/profile";
import { GENDERS, PASS_TYPES, type Profile } from "@/lib/types";

export default function ProfileForm({ profile, readOnly }: { profile: Profile | null; readOnly?: boolean }) {
  const [state, action, pending] = useActionState(saveProfile, undefined);
  return (
    <form action={action} className="flex max-w-xl flex-col gap-5">
      <fieldset disabled={readOnly} className="grid gap-4 sm:grid-cols-2">
        <label className="label sm:col-span-2">Name<input name="name" required defaultValue={profile?.name ?? ""} className="field" /></label>
        <label className="label">Number of pax<input name="pax" type="number" min={1} max={10} required defaultValue={profile?.pax ?? 1} className="field" /></label>
        <label className="label">Gender
          <select name="gender" defaultValue={profile?.gender ?? GENDERS[0]} className="field">{GENDERS.map((g) => <option key={g}>{g}</option>)}</select>
        </label>
        <label className="label">Nationality<input name="nationality" required defaultValue={profile?.nationality ?? ""} className="field" /></label>
        <label className="label">Occupation<input name="occupation" required defaultValue={profile?.occupation ?? ""} className="field" /></label>
        <label className="label sm:col-span-2">Work pass type
          <select name="pass_type" defaultValue={profile?.pass_type ?? PASS_TYPES[0]} className="field">{PASS_TYPES.map((p) => <option key={p}>{p}</option>)}</select>
        </label>
      </fieldset>
      {readOnly && <p className="text-sm text-slate">The shared demo profile is read-only.</p>}
      {state?.error && <p role="alert" className="text-sm font-medium text-flag">{state.error}</p>}
      {state?.saved && <p role="status" className="text-sm font-medium text-ok">Profile saved.</p>}
      {!readOnly && <button disabled={pending} className="btn self-start">{pending ? "Saving…" : "Save profile"}</button>}
    </form>
  );
}
