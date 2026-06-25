import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/lib/i18n";
import { getT } from "@/lib/i18n/t";
import { getCatalogCategory, itemSlug, getItemBrand } from "@/lib/data/catalog";
import { applyCatItems } from "@/lib/data/overrides";
import { customAsCatItems } from "@/lib/data/customProducts";
import { catTitleOverride, isCategoryHidden } from "@/lib/data/siteConfig";
import EshopBrowser, { type EshopItem, type EshopCat } from "@/components/eshop/EshopBrowser";

export const dynamic = "force-dynamic";

// E-parduotuvės kategorijos (aksesuarai, echolotai, Stronger, banglentės).
const ESHOP_CATEGORIES = [
  "aksesuarai",
  "echolotai",
  "inkaravimo-sistemos",
  "banglentes",
] as const;

export const metadata = {
  title: "Parduotuvė — Laivynas",
  description:
    "Jūrinių aksesuarų, echolotų, Stronger inkaravimo sistemų ir banglenčių e-parduotuvė.",
};

export default async function EshopPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getT(locale as Locale);

  const items: EshopItem[] = [];
  const cats: EshopCat[] = [];

  for (const slug of ESHOP_CATEGORIES) {
    if (isCategoryHidden(slug)) continue;
    const cat = getCatalogCategory(slug);
    if (!cat) continue;
    const title = catTitleOverride(slug, locale) ?? t("cattitle." + slug);
    const catItems = [...applyCatItems(slug, cat.items), ...customAsCatItems(slug)];
    for (const it of catItems) {
      items.push({
        name: it.name,
        price: it.price,
        oldPrice: it.oldPrice,
        image: it.image,
        slug: itemSlug(it.url),
        category: slug,
        categoryTitle: title,
        brand: getItemBrand(it),
      });
    }
    cats.push({ slug, title, count: catItems.length });
  }

  // Osculati jūriniai aksesuarai — ruošiama.
  cats.push({ slug: "osculati", title: "Osculati", count: 0, comingSoon: true });

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <header className="mb-8 max-w-2xl">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-[var(--color-brand)]">
          {t("eshop.eyebrow")}
        </p>
        <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
          {t("eshop.title")}
        </h1>
        <p className="mt-2 text-slate-600">{t("eshop.intro")}</p>
      </header>

      <EshopBrowser items={items} cats={cats} locale={locale} />
    </div>
  );
}
