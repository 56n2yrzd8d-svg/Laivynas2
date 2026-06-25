import { notFound } from "next/navigation";
import Link from "next/link";
import { catalogCategories, getCatalogCategory } from "@/lib/data/catalog";
import { isLocale, type Locale } from "@/lib/i18n";
import { getT } from "@/lib/i18n/t";
import CatalogBrowser from "@/components/catalog/CatalogBrowser";
import { applyCatItems } from "@/lib/data/overrides";
import { customAsCatItems } from "@/lib/data/customProducts";
import { getCustomCategory } from "@/lib/data/customCategories";
import { catTitleOverride, isCategoryHidden } from "@/lib/data/siteConfig";

// Skaitome admin pakeitimus kiekvienos užklausos metu.
export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return Object.keys(catalogCategories).map((category) => ({ category }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const cat = getCatalogCategory(category);
  return cat ? { title: `${cat.title} — Laivynas`, description: cat.intro } : {};
}

export default async function CatalogCategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; category: string }>;
  searchParams: Promise<{ gamintojas?: string | string[] }>;
}) {
  const { locale, category } = await params;
  if (!isLocale(locale)) notFound();
  const t = getT(locale as Locale);
  if (isCategoryHidden(category)) notFound(); // paslėpta adminu
  const builtin = getCatalogCategory(category);
  const custom = builtin ? undefined : getCustomCategory(category, locale);
  const cat = builtin ?? custom;
  if (!cat) notFound();
  // Custom kategorijų prekės ateina iš custom produktų; built-in — su admin pakeitimais.
  const items = builtin
    ? [...applyCatItems(category, builtin.items), ...customAsCatItems(category)]
    : customAsCatItems(category);
  // Pavadinimas/įžanga: built-in iš i18n, custom — iš įrašo.
  const title = catTitleOverride(category, locale) ?? (builtin ? t("cattitle." + category) : cat.title);
  const intro = builtin ? t("catintro." + category) : cat.intro;

  const { gamintojas } = await searchParams;
  const initialBrand = Array.isArray(gamintojas) ? gamintojas[0] : gamintojas;

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <nav className="mb-5 flex items-center gap-2 text-sm text-slate-500">
        <Link href={`/${locale}`} className="hover:text-[var(--color-brand)]">
          {t("nav.home")}
        </Link>
        <span className="text-slate-300">/</span>
        <span className="text-slate-700">{t("cattitle." + category)}</span>
      </nav>

      <header className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
          {title}
        </h1>
        <p className="mt-2 text-slate-600">{intro}</p>
        <p className="mt-1 text-sm text-slate-400">{items.length} {t("common.products")}</p>
      </header>

      <CatalogBrowser
        items={items}
        initialBrand={initialBrand}
        productBase={`/${locale}/katalogas/${category}`}
        fit={
          [
            "varikliai",
            "echolotai",
            "elektriniai-varikliai",
            "aksesuarai",
            "inkaravimo-sistemos",
            "banglentes",
          ].includes(category)
            ? "contain"
            : "cover"
        }
        powerFilter={category === "varikliai"}
        locale={locale}
      />

      <p className="mt-8 text-xs text-slate-400">
        {t("product.catalogNote")}
      </p>
    </div>
  );
}
