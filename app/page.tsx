import AuthForms from "./AuthForms";
import Specimen from "./Specimen";
import Wordmark from "@/components/Wordmark";
import { demoSignIn } from "./actions/auth";

export default function Landing() {
  return (
    <main className="mx-auto grid min-h-screen w-full max-w-6xl items-center gap-12 px-5 py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16">
      <section className="flex flex-col items-start gap-8">
        <Wordmark href="/" />
        <h1 className="max-w-xl text-[clamp(2.5rem,6vw,4.25rem)] font-extrabold leading-[1] tracking-tight">
          Rental search where the description is the truth.
        </h1>
        <p className="max-w-md text-lg text-slate">
          Agents tag listings wrong. We read what they wrote and show you where the tags disagree.
        </p>
        <form action={demoSignIn}>
          <button className="btn h-14 px-8 text-lg">Continue as demo user</button>
        </form>
        <div className="w-full max-w-md border-t border-line pt-6">
          <AuthForms />
        </div>
      </section>
      <Specimen />
    </main>
  );
}
