import { Suspense } from "react";
import { redirect } from "next/navigation";
import PageLoading from "@/components/PageLoading";
import ProfileForm from "@/components/ProfileForm";
import { getSession } from "@/lib/session";

async function Form() {
  const { user, profile } = await getSession();
  if (!user) redirect("/");
  return <ProfileForm profile={profile} readOnly={Boolean(profile?.is_demo && !user.is_anonymous)} />;
}

export default function Page() {
  return (
    <main className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-16">
      <header>
        <h1 className="text-[clamp(2rem,4.5vw,3.25rem)] font-extrabold leading-[1.05] tracking-tight">Tell us about you</h1>
        <p className="mt-4 max-w-sm text-lg text-slate">
          Your viewing assistant shares these six details with agents and nothing else.
        </p>
      </header>
      <Suspense fallback={<PageLoading />}><Form /></Suspense>
    </main>
  );
}
