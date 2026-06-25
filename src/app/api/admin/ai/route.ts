import { NextResponse } from "next/server";
import { isAuthed } from "@/lib/admin/auth";
import { generateText, aiConfigured, type AiInput } from "@/lib/admin/ai";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET() {
  if (!(await isAuthed())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ configured: aiConfigured() });
}

export async function POST(req: Request) {
  if (!(await isAuthed())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  if (!aiConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "AI dar nesukonfigūruotas. Nustatykite ANTHROPIC_API_KEY aplinkos kintamąjį (.env), tada paleiskite serverį iš naujo.",
      },
      { status: 503 },
    );
  }
  const body = (await req.json().catch(() => null)) as AiInput | null;
  if (!body || !body.kind) {
    return NextResponse.json({ error: "bad body" }, { status: 400 });
  }
  try {
    const text = await generateText(body);
    return NextResponse.json({ ok: true, text });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "AI klaida";
    return NextResponse.json({ ok: false, error: msg }, { status: 502 });
  }
}
