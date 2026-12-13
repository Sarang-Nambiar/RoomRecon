import Link from "next/link";
import { getSession } from "@/lib/session";
import { signOut } from "@/app/actions/auth";
import NavLink from "@/components/NavLink";
import Wordmark from "@/components/Wordmark";

export default async function Navbar() {
  const { user, profile } = await getSession();
  if (!user) return null;
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-1 px-5 py-3" aria-label="Main">
        <Wordmark />
        <div className="order-last flex w-full items-center gap-6 sm:order-none sm:w-auto">
          <NavLink href="/search">Search</NavLink>
          <NavLink href="/contracts">Contract checker</NavLink>
          <NavLink href="/about">About</NavLink>
        </div>
        <div className="ml-auto flex items-center gap-4">
          {profile?.is_demo && <span className="rounded-full bg-mark px-2.5 py-0.5 text-xs font-semibold">Demo mode</span>}
          <Link href="/profile" className="text-sm font-medium hover:underline">{profile?.name ?? "Profile"}</Link>
          <form action={signOut}><button className="text-sm text-slate hover:text-ink hover:underline">Sign out</button></form>
        </div>
      </nav>
    </header>
  );
}
