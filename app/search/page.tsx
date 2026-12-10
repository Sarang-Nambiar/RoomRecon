import { Suspense } from "react";
import { redirect } from "next/navigation";
import SearchPanel from "@/components/SearchPanel";
import { getSession } from "@/lib/session";

async function Guard() {
  const { profile } = await getSession();
  if (!profile?.onboarded) redirect("/onboarding");
  return <SearchPanel />;
}

export default function Search() {
  return (
    <main className="mx-auto w-full max-w-6xl p-4">
      <Suspense fallback={<p className="text-zinc-500">Loading…</p>}><Guard /></Suspense>
    </main>
  );
}
