import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { isAuthed } from "@/lib/admin/auth";

export const runtime = "nodejs";

const ALLOWED = ["jpg", "jpeg", "png", "webp", "gif", "avif"];

export async function POST(req: Request) {
  if (!(await isAuthed())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "no file" }, { status: 400 });
  }
  const ext = (file.name.split(".").pop() || "jpg")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  if (!ALLOWED.includes(ext)) {
    return NextResponse.json({ error: "unsupported type" }, { status: 400 });
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  const fname = `up-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const dir = path.join(process.cwd(), "public", "uploads");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, fname), bytes);
  return NextResponse.json({ ok: true, path: `/uploads/${fname}` });
}
