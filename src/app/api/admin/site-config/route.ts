import { NextResponse } from "next/server";
import { isAuthed } from "@/lib/admin/auth";
import { readSiteConfig, writeSiteConfig } from "@/lib/data/siteConfig";
import { catalogCategories } from "@/lib/data/catalog";
import { readCustomCategories } from "@/lib/data/customCategories";
import { allManufacturers } from "@/lib/data/manufacturers";

export const runtime = "nodejs";

export async function GET() {
  if (!(await isAuthed())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const categories = [
    ...Object.entries(catalogCategories).map(([slug, c]) => ({ slug, title: c.title })),
    ...readCustomCategories().map((c) => ({ slug: c.slug, title: c.titleLt })),
  ];
  const manufacturers = allManufacturers.map((m) => ({ slug: m.slug, name: m.name }));
  return NextResponse.json({
    config: readSiteConfig(),
    categories,
    manufacturers,
  });
}

export async function POST(req: Request) {
  if (!(await isAuthed())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "bad body" }, { status: 400 });
  }
  const saved = writeSiteConfig(body);
  return NextResponse.json({ ok: true, config: saved });
}
