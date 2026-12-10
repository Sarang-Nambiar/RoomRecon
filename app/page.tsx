import AuthForms from "./AuthForms";
import { demoSignIn } from "./actions/auth";

export default function Landing() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center gap-8 p-6">
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-tight">RoomRecon</h1>
        <p className="mt-2 text-zinc-600">Rental search where the description is the truth.</p>
      </div>
      <form action={demoSignIn} className="w-full">
        <button className="w-full rounded-xl bg-emerald-600 px-4 py-3 text-lg font-semibold text-white hover:bg-emerald-700">
          Continue as demo user
        </button>
      </form>
      <p className="text-sm text-zinc-500">or use your own account</p>
      <AuthForms />
    </main>
  );
}
