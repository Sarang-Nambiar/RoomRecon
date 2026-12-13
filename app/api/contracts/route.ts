import { NextResponse } from "next/server";
import { analyseContract, MAX_PDF_BYTES, pdfToText } from "@/lib/contracts";
import { sampleById } from "@/lib/sample-contracts";
import { getSession } from "@/lib/session";

export const maxDuration = 120;

// Best-effort per-user throttle (resets on cold start), same approach as search.
const recent = new Map<string, number[]>();

export async function POST(req: Request) {
  const { user } = await getSession();
  if (!user) return NextResponse.json({ ok: false, error: "Please sign in." }, { status: 401 });

  const now = performance.timeOrigin + performance.now();
  const hits = (recent.get(user.id) ?? []).filter((t) => now - t < 10 * 60_000);
  if (hits.length >= 5) return NextResponse.json({ ok: false, error: "You've checked several contracts already. Try again in a few minutes." }, { status: 429 });
  recent.set(user.id, [...hits, now]);

  try {
    const form = await req.formData();
    const sample = form.get("sample");
    let text: string;
    if (typeof sample === "string" && sample) {
      const s = sampleById(sample);
      if (!s) return NextResponse.json({ ok: false, error: "Unknown sample contract." }, { status: 400 });
      text = s.text;
    } else {
      const file = form.get("file");
      if (!(file instanceof File)) return NextResponse.json({ ok: false, error: "Choose a PDF to check." }, { status: 400 });
      if (file.size > MAX_PDF_BYTES) return NextResponse.json({ ok: false, error: "That PDF is over 4 MB. Upload a smaller file." }, { status: 413 });
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (String.fromCharCode(...bytes.slice(0, 5)) !== "%PDF-") return NextResponse.json({ ok: false, error: "That file isn't a PDF." }, { status: 415 });
      text = await pdfToText(bytes);
    }
    const out = await analyseContract(text);
    return NextResponse.json(out, { status: out.ok ? 200 : 422 });
  } catch (e) {
    console.error("contract analysis failed", e);
    return NextResponse.json({ ok: false, error: "We couldn't analyse this contract. Please try again." }, { status: 500 });
  }
}
