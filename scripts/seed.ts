// node --env-file=.env scripts/seed.ts   (idempotent: replaces agents + listings)
// Also creates the shared fallback demo user if DEMO_EMAIL/DEMO_PASSWORD are set.
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
const db = createClient(url, key, { auth: { persistSession: false } });

const agents = JSON.parse(readFileSync("seed/agents.json", "utf8"));
const listings = JSON.parse(readFileSync("seed/listings.json", "utf8"));
const derived = JSON.parse(readFileSync("seed/listings.derived.json", "utf8"));

// listings reference agents, so clear listings first.
await db.from("listings").delete().not("id", "is", null);
await db.from("agents").delete().not("id", "is", null);

const { data: ag, error: e1 } = await db.from("agents").insert(agents).select("id");
if (e1) throw e1;

const rows = listings.map((l: any, i: number) => ({
  title: l.title, price: l.price, area: l.area, mrt: l.mrt, tags: l.tags, description: l.description,
  agent_id: ag![l.agent].id,
  derived: derived[i].derived,
  mismatches: derived[i].mismatches,
  embedding: JSON.stringify(derived[i].embedding),
}));
const { error: e2 } = await db.from("listings").insert(rows);
if (e2) throw e2;
console.log(`seeded ${ag!.length} agents, ${rows.length} listings`);

const email = process.env.DEMO_EMAIL, password = process.env.DEMO_PASSWORD;
if (email && password) {
  const { data, error } = await db.auth.admin.createUser({ email, password, email_confirm: true });
  const id = data?.user?.id;
  if (error && !/already/i.test(error.message)) throw error;
  if (id) {
    await db.from("profiles").upsert({ id, name: "Alex Tan", pax: 1, gender: "Male", nationality: "Singaporean",
      occupation: "Software Engineer", pass_type: "Citizen", is_demo: true, onboarded: true });
    console.log("created shared demo user");
  } else console.log("shared demo user already exists");
}
