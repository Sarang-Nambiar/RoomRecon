import Link from "next/link";
import type { Profile } from "@/lib/types";

// Compact "searching as" strip: the profile agents will see, with a way to edit it.
export default function ProfileSummary({ profile }: { profile: Profile }) {
  const details = [
    profile.pax != null && `${profile.pax} pax`,
    profile.occupation,
    profile.nationality,
    profile.pass_type,
    profile.gender,
  ].filter((x): x is string => Boolean(x));

  return (
    <aside aria-label="Profile used for this search"
      className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-md border border-line bg-surface px-4 py-3">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate">Searching as</p>
        <p className="truncate font-semibold">
          {profile.name || "Unnamed profile"}
          {profile.is_demo && <span className="ml-2 rounded-full border border-line px-2 py-0.5 text-xs font-medium text-slate">Demo</span>}
        </p>
      </div>
      {details.length > 0 && (
        <ul className="flex flex-1 flex-wrap gap-x-3 gap-y-1 text-sm text-slate">
          {details.map((d, i) => (
            <li key={d} className="flex items-center gap-3">
              {i > 0 && <span aria-hidden="true" className="h-1 w-1 rounded-full bg-line" />}
              {d}
            </li>
          ))}
        </ul>
      )}
      <Link href="/profile" className="text-sm font-semibold underline underline-offset-4 hover:text-ok">
        {profile.is_demo ? "View profile" : "Edit profile"}
      </Link>
    </aside>
  );
}
