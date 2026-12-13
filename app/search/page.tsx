import { Suspense } from "react";
import { redirect } from "next/navigation";
import PageLoading from "@/components/PageLoading";
import SearchPanel from "@/components/SearchPanel";
import { placeNames } from "@/lib/rules";
import { getSession } from "@/lib/session";

async function Guard() {
  const { profile } = await getSession();
  if (!profile?.onboarded) redirect("/onboarding");
  return <SearchPanel places={placeNames()} profile={profile} />;
}

export default function Search() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:py-14">
      <Suspense fallback={<PageLoading />}><Guard /></Suspense>
    </main>
  );
}
