import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import Wordmark from "@/components/Wordmark";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "About RoomRecon" };

// Signed-out visitors have no navbar, so give them a way back.
async function Masthead() {
  const { user } = await getSession();
  if (user) return null;
  return <div className="mb-10"><Wordmark href="/" /></div>;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-4 border-t border-line py-10 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-12">
      <h2 className="text-xl font-bold tracking-tight">{title}</h2>
      <div className="flex max-w-prose flex-col gap-4 text-lg leading-relaxed">{children}</div>
    </section>
  );
}

const PROBLEMS = [
  {
    problem: "Filters are unreliable",
    fix: (
      <>
        Agents don&apos;t have to fill in fields like whole unit or common room, and tags get gamed. RoomRecon reads each description, pulls out room type, cooking, owner staying and more, and keeps the sentence it found each one in. Search trusts those over the tags. When a tag contradicts the description, you see it struck through, like <s className="text-flag">whole unit</s> on a listing that says &ldquo;common room, owner staying&rdquo;.
      </>
    ),
    status: "Live",
  },
  {
    problem: "Every enquiry starts the same way",
    fix: "A viewing assistant will send your profile, confirm the unit is still available and propose viewing slots. It will never negotiate, agree to anything or handle payment. If something needs you, it stops and asks.",
    status: "Coming soon",
  },
  {
    problem: "Contracts are hard to read",
    fix: "Upload a letter of intent or tenancy agreement. RoomRecon hides your personal details, then rates each clause normal, check or unusual in plain English, with the exact wording quoted.",
    status: "Live",
  },
];

export default function About() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:py-14">
      <Suspense fallback={null}><Masthead /></Suspense>
      <h1 className="max-w-3xl text-[clamp(2.5rem,6.5vw,4.5rem)] font-extrabold leading-[0.98] tracking-tight">Rental search where the description is the truth</h1>
      <p className="mt-6 max-w-xl text-xl text-slate">
        Finding a room in Singapore takes too long because the listing fields can&apos;t be trusted. The description usually can. RoomRecon starts from there.
      </p>

      <div className="mt-14">
        <Section title="Three problems, three fixes">
          <ul className="flex flex-col gap-8">
            {PROBLEMS.map((p) => (
              <li key={p.problem}>
                <h3 className="text-lg font-semibold">{p.problem}</h3>
                <p className="mt-1">{p.fix}</p>
                <p className={`mt-1 text-base font-medium ${p.status === "Live" ? "text-ok" : "text-slate"}`}>{p.status}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Your privacy">
          <p>
            Contracts contain things you shouldn&apos;t hand to a stranger. Before a contract is analysed, rules replace NRIC and FIN numbers, phone numbers, emails, passport and bank account numbers, addresses, unit numbers, and names that follow &ldquo;Landlord:&rdquo; or &ldquo;Tenant:&rdquo;. Only the masked text goes to the AI model. You can read exactly what it saw, with each hidden detail shown as a placeholder.
          </p>
          <p>We don&apos;t keep your PDF or its text. The viewing assistant will only ever be given your name, number of pax, gender, nationality, occupation and pass type.</p>
        </Section>

        <Section title="What it can't do">
          <ul className="flex list-disc flex-col gap-2 pl-5">
            <li>Photos are not analysed. They can be misleading, and reading them is expensive.</li>
            <li>Masking uses fixed rules. An unusual format, such as a misspelt label, can slip past it, so check the masked text before you upload anything sensitive.</li>
            <li>The contract checker reads text PDFs only, not scans, and it is not legal advice.</li>
            <li>The agents in this demo are simulated. In real life they work on WhatsApp.</li>
          </ul>
        </Section>

        <Section title="What's next">
          <ul className="flex list-disc flex-col gap-2 pl-5">
            <li>The viewing assistant, with live chat and alerts when it needs you.</li>
            <li>A WhatsApp handoff for details that shouldn&apos;t go through the app.</li>
            <li>Google Calendar, so viewing slots come from your real availability.</li>
            <li>A dashboard for agents, and image analysis.</li>
          </ul>
        </Section>
      </div>

      <div className="border-t border-line pt-8">
        <Link href="/search" className="btn">Start a search</Link>
      </div>
    </main>
  );
}
