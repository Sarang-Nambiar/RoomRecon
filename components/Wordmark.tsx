import Link from "next/link";

// A marker swipe under the name: the product's one signature gesture.
export default function Wordmark({ href = "/search", className = "" }: { href?: string; className?: string }) {
  return (
    <Link href={href} className={`inline-block text-xl font-extrabold tracking-tight ${className}`}>
      <span className="bg-[linear-gradient(var(--color-mark),var(--color-mark))] bg-[length:100%_0.38em] bg-bottom bg-no-repeat">RoomRecon</span>
    </Link>
  );
}
