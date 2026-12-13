"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const active = usePathname().startsWith(href);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`py-1 text-sm font-medium decoration-2 underline-offset-[6px] hover:underline ${active ? "underline decoration-mark" : "text-slate hover:text-ink"}`}
    >
      {children}
    </Link>
  );
}
