import { Suspense } from "react";
import { redirect } from "next/navigation";
import ContractChecker from "@/components/ContractChecker";
import PageLoading from "@/components/PageLoading";
import { getSession } from "@/lib/session";

async function Guard() {
  const { user, profile } = await getSession();
  if (!user) redirect("/");
  if (!profile?.onboarded) redirect("/onboarding");
  return <ContractChecker />;
}

export default function Contracts() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:py-14">
      <Suspense fallback={<PageLoading />}><Guard /></Suspense>
    </main>
  );
}
