import { Suspense } from "react";
import { redirect } from "next/navigation";
import ProfileForm from "@/components/ProfileForm";
import { getSession } from "@/lib/session";

async function Form() {
  const { user, profile } = await getSession();
  if (!user) redirect("/");
  return <ProfileForm profile={profile} readOnly={Boolean(profile?.is_demo && !user.is_anonymous)} />;
}

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-6xl p-4">
      <h1 className="text-2xl font-bold">Tell us about you</h1>
      <p className="mb-4 text-zinc-600">This is the only information the viewing assistant will ever share with agents.</p>
      <Suspense fallback={<p className="text-zinc-500">Loading…</p>}><Form /></Suspense>
    </main>
  );
}
