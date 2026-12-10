import { connection, NextResponse } from "next/server";

const REQUIRED = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "OPENAI_API_KEY",
];

// Reports which env vars are set (names only, never values).
export async function GET() {
  await connection(); // opt out of prerendering so env is read at request time
  const env = Object.fromEntries(REQUIRED.map((k) => [k, Boolean(process.env[k])]));
  const ok = Object.values(env).every(Boolean);
  return NextResponse.json({ ok, env }, { status: ok ? 200 : 503 });
}
