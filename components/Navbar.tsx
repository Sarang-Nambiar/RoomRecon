import Link from "next/link";
import { getSession } from "@/lib/session";
import { signOut } from "@/app/actions/auth";

export default async function Navbar() {
  const { user, profile } = await getSession();
  if (!user) return null;
  const link = "text-sm font-medium text-emerald-400 transition hover:text-emerald-200";
  return (
    <header className="sticky top-0 z-30 border-b border-emerald-900 bg-black">
      <nav className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
        <Link href="/search" className="text-lg font-bold tracking-tight text-emerald-400">RoomRecon</Link>
        <Link href="/search" className={link}>Search</Link>
        <Link href="/contracts" className={link}>Contract checker</Link>
        <Link href="/about" className={link}>About</Link>
        <div className="ml-auto flex items-center gap-4">
          {profile?.is_demo && <span className="rounded-full bg-emerald-400 px-2 py-0.5 text-xs font-semibold text-black">Demo mode</span>}
          <Link href="/profile" className={link}>{profile?.name ?? "Profile"}</Link>
          <form action={signOut}><button className={link}>Sign out</button></form>
        </div>
      </nav>
    </header>
  );
}
