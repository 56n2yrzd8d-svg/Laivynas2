import { NextResponse } from "next/server";
import { isAuthed } from "@/lib/admin/auth";
import { readSettings, writeSettings } from "@/lib/data/settings";

export const runtime = "nodejs";

export async function GET() {
  if (!(await isAuthed())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ settings: readSettings() });
}

export async function POST(req: Request) {
  if (!(await isAuthed())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "bad body" }, { status: 400 });
  }
  const saved = writeSettings(body);
  return NextResponse.json({ ok: true, settings: saved });
}
