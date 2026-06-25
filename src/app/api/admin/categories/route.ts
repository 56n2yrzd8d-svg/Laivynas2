import { NextResponse } from "next/server";
import { isAuthed } from "@/lib/admin/auth";
import {
  readCustomCategories,
  addCustomCategory,
  deleteCustomCategory,
} from "@/lib/data/customCategories";

export const runtime = "nodejs";

export async function GET() {
  if (!(await isAuthed())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ categories: readCustomCategories() });
}

export async function POST(req: Request) {
  if (!(await isAuthed())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "bad body" }, { status: 400 });

  if (body.action === "delete") {
    if (!body.slug) return NextResponse.json({ error: "slug required" }, { status: 400 });
    deleteCustomCategory(String(body.slug));
    return NextResponse.json({ ok: true });
  }

  // add
  if (!body.titleLt) {
    return NextResponse.json({ error: "titleLt required" }, { status: 400 });
  }
  const c = addCustomCategory({
    titleLt: String(body.titleLt),
    titleEn: body.titleEn ? String(body.titleEn) : undefined,
    introLt: body.introLt ? String(body.introLt) : undefined,
    introEn: body.introEn ? String(body.introEn) : undefined,
    slug: body.slug ? String(body.slug) : undefined,
  });
  return NextResponse.json({ ok: true, category: c });
}
