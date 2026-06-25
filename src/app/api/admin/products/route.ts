import { NextResponse } from "next/server";
import { isAuthed } from "@/lib/admin/auth";
import {
  readOverrides,
  setOverride,
  imageRemoval,
  boatKey,
  catKey,
  type Override,
} from "@/lib/data/overrides";
import { catalogCategories, itemSlug, getItemBrand } from "@/lib/data/catalog";
import { allManufacturers } from "@/lib/data/manufacturers";
import { boatImages, catalogImages } from "@/lib/data/galleries";
import { catalogDescription } from "@/lib/data/catalogText";
import { boatContent } from "@/lib/i18n/content";
import {
  readCustom,
  addCustom,
  updateCustom,
  deleteCustom,
} from "@/lib/data/customProducts";
import { customCategoryTitles } from "@/lib/data/customCategories";

export const runtime = "nodejs";

export interface AdminProduct {
  key: string;
  kind: "boat" | "cat" | "custom";
  group: string;
  category?: string; // katalogo kategorijos slug (cat / custom)
  name: string;
  price: number | null;
  image: string;
  images: string[]; // visa galerija (admin nuotraukų tvarkymui)
  currentDescription: string;
  hidden: boolean;
  override: Override | null;
}

const num = (v: unknown) =>
  v === "" || v === null || v === undefined ? undefined : Number(v);

export async function GET() {
  if (!(await isAuthed())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const ov = readOverrides();
  const products: AdminProduct[] = [];

  for (const m of allManufacturers) {
    for (const b of m.models) {
      const key = boatKey(m.slug, b.slug);
      products.push({
        key,
        kind: "boat",
        group: m.name,
        name: b.name,
        price: b.priceEurFrom,
        image: b.images.hero,
        images: boatImages(b),
        currentDescription: boatContent(b, "lt").description,
        hidden: !!ov[key]?.hidden,
        override: ov[key] ?? null,
      });
    }
  }

  for (const [cat, c] of Object.entries(catalogCategories)) {
    for (const it of c.items) {
      const slug = itemSlug(it.url);
      const key = catKey(cat, slug);
      products.push({
        key,
        kind: "cat",
        group: c.title,
        category: cat,
        name: it.name,
        price: it.price,
        image: it.image,
        images: catalogImages(cat, slug, it),
        currentDescription:
          catalogDescription(cat, slug, it.name, getItemBrand(it), "lt", it.meta) ??
          "",
        hidden: !!ov[key]?.hidden,
        override: ov[key] ?? null,
      });
    }
  }

  // Admin sukurti (custom) produktai
  const customCatTitle: Record<string, string> = Object.fromEntries(
    customCategoryTitles("lt").map((c) => [c.slug, c.title]),
  );
  for (const p of readCustom()) {
    products.push({
      key: `custom:${p.id}`,
      kind: "custom",
      group: catalogCategories[p.category]?.title ?? customCatTitle[p.category] ?? p.category,
      category: p.category,
      name: p.name,
      price: p.price,
      image: p.image ?? "",
      images: p.image ? [p.image] : [],
      currentDescription: "",
      hidden: !!p.hidden,
      override: {
        price: p.price ?? undefined,
        salePrice: p.salePrice,
        description: p.description,
        image: p.image,
        hidden: p.hidden,
      },
    });
  }

  const categories = [
    ...Object.entries(catalogCategories).map(([slug, c]) => ({
      slug,
      title: c.title,
    })),
    ...customCategoryTitles("lt"),
  ];

  return NextResponse.json({ products, categories });
}

export async function POST(req: Request) {
  if (!(await isAuthed())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "bad body" }, { status: 400 });

  // ── Pridėti naują produktą ──
  if (body.action === "add") {
    if (!body.name || !body.category) {
      return NextResponse.json({ error: "name & category required" }, { status: 400 });
    }
    const p = addCustom({
      category: String(body.category),
      name: String(body.name),
      price: num(body.price) ?? null,
      salePrice: num(body.salePrice),
      description: body.description || undefined,
      image: body.image || undefined,
      hidden: false,
    });
    return NextResponse.json({ ok: true, product: p });
  }

  if (!body.key) {
    return NextResponse.json({ error: "missing key" }, { status: 400 });
  }
  const key = String(body.key);

  // ── Galerijos nuotraukos pašalinimas / grąžinimas ──
  if (body.action === "removeImage" || body.action === "restoreImage") {
    if (!body.image) {
      return NextResponse.json({ error: "no image" }, { status: 400 });
    }
    const saved = imageRemoval(key, String(body.image), body.action === "removeImage");
    return NextResponse.json({ ok: true, override: saved });
  }

  // ── Pašalinti ──
  if (body.action === "delete") {
    if (key.startsWith("custom:")) {
      deleteCustom(key.slice("custom:".length));
      return NextResponse.json({ ok: true, deleted: true });
    }
    return NextResponse.json(
      { error: "Įmontuotų prekių pašalinti negalima — naudokite paslėpimą." },
      { status: 400 },
    );
  }

  // ── Atnaujinti ──
  if (key.startsWith("custom:")) {
    const saved = updateCustom(key.slice("custom:".length), {
      ...(("price" in body) && { price: num(body.price) ?? null }),
      ...(("salePrice" in body) && { salePrice: num(body.salePrice) }),
      ...(("description" in body) && { description: body.description || undefined }),
      ...(("image" in body) && { image: body.image || undefined }),
      ...(("hidden" in body) && { hidden: !!body.hidden }),
      ...(body.name ? { name: String(body.name) } : {}),
    });
    return NextResponse.json({ ok: true, custom: saved });
  }

  const patch: Override = {};
  if ("price" in body) patch.price = num(body.price);
  if ("salePrice" in body) patch.salePrice = num(body.salePrice);
  if ("description" in body) patch.description = body.description || undefined;
  if ("image" in body) patch.image = body.image || undefined;
  if ("hidden" in body) patch.hidden = !!body.hidden;

  const saved = setOverride(key, patch);
  return NextResponse.json({ ok: true, override: saved });
}
