import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/lib/i18n";
import { getT } from "@/lib/i18n/t";
import {
  catalogCategories,
  getCatalogCategory,
  getItemBrand,
  itemSlug,
  type CatalogItem,
} from "@/lib/data/catalog";
import { catalogGalleryFor } from "@/lib/data/galleries";
import { contacts } from "@/lib/data/site";
import ProductGallery from "@/components/catalog/ProductGallery";
import BoatImage from "@/components/ui/BoatImage";
import { catItemOverride, effectivePricing, catKey, filterImages } from "@/lib/data/overrides";
import { catalogDescription, catalogSpecs } from "@/lib/data/catalogText";
import { findCustom } from "@/lib/data/customProducts";
import { getCustomCategory } from "@/lib/data/customCategories";
import { catTitleOverride, isCategoryHidden } from "@/lib/data/siteConfig";

export const dynamic = "force-dynamic";

// Kategorijos, turinčios atskirus produktų puslapius.
const PRODUCT_CATEGORIES = [
  "motojachtos",
  "varikliai",
  "echolotai",
  "priekabos",
  "elektriniai-varikliai",
  "naudoti-laivai",
  "aksesuarai",
  "inkaravimo-sistemos",
  "banglentes",
] as const;

const galleryFor = catalogGalleryFor;

// Aprašas pagal kategoriją (bendras su admin sąrašu).
const describe = catalogDescription;

export function generateStaticParams() {
  return PRODUCT_CATEGORIES.flatMap((category) =>
    (catalogCategories[category]?.items ?? []).map((item) => ({
      category,
      slug: itemSlug(item.url),
    })),
  );
}

function findItem(category: string, slug: string): CatalogItem | undefined {
  return getCatalogCategory(category)?.items.find(
    (i) => itemSlug(i.url) === slug,
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category, slug } = await params;
  const item = findItem(category, slug);
  return item ? { title: `${item.name} — Laivynas` } : {};
}

const eur = (n: number | null) =>
  n === null ? "Kaina pagal užklausą" : `${n.toLocaleString("lt-LT")} €`;

export default async function CatalogProductPage({
  params,
}: {
  params: Promise<{ locale: string; category: string; slug: string }>;
}) {
  const { locale, category, slug } = await params;
  if (!isLocale(locale)) notFound();
  const t = getT(locale as Locale);
  if (isCategoryHidden(category)) notFound(); // paslėpta adminu
  const builtinCat = getCatalogCategory(category);
  const cat = builtinCat ?? getCustomCategory(category, locale);
  if (!cat) notFound();
  const catTitle =
    catTitleOverride(category, locale) ?? (builtinCat ? t("cattitle." + category) : cat.title);

  // Built-in prekė arba admin sukurtas (custom) produktas.
  const resolved = findItem(category, slug);
  const custom = resolved ? undefined : findCustom(slug);
  if (!resolved && (!custom || custom.category !== category || custom.hidden)) {
    notFound();
  }
  // Built-in pakeitimas; jei paslėpta — 404.
  const ov = resolved ? catItemOverride(category, resolved.url) : undefined;
  if (ov?.hidden) notFound();

  const isCustom = !resolved;
  const item: CatalogItem = resolved ?? {
    name: custom!.name,
    price: custom!.price,
    image: custom!.image ?? "",
    url: `/custom/${custom!.id}`,
  };

  const base = `/${locale}`;
  const brand = isCustom ? "" : getItemBrand(item);
  // Kainos: custom — iš salePrice; built-in — iš admin pakeitimo.
  const priceSrc = isCustom ? { salePrice: custom!.salePrice } : ov;
  const eff = effectivePricing(priceSrc, item.price);
  const price = eff.price;
  // „Sena" kaina: iš nuolaidos arba originali akcijos kaina (built-in).
  const oldPrice =
    eff.oldPrice ?? (!isCustom && ov?.price == null ? item.oldPrice : undefined);
  const pct =
    oldPrice && price && oldPrice > price
      ? Math.floor((1 - price / oldPrice) * 100)
      : null;
  const gallery = isCustom
    ? custom!.image
      ? [custom!.image]
      : []
    : ov?.image
      ? [ov.image]
      : filterImages(
          catKey(category, slug),
          galleryFor(category, slug) ?? [item.image],
        );
  const description = isCustom
    ? custom!.description || null
    : ov?.description ||
      describe(category, slug, item.name, brand, locale, item.meta);
  const specs = isCustom
    ? []
    : catalogSpecs(category, slug, item.name, brand, locale, item.meta);

  // Susiję tos pačios kategorijos/gamintojo modeliai.
  const related = cat.items
    .filter((i) => i.name !== item.name && getItemBrand(i) === brand)
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <nav className="mb-5 flex flex-wrap items-center gap-2 text-sm text-slate-500">
        <Link href={base} className="hover:text-[var(--color-brand)]">
          {t("nav.home")}
        </Link>
        <span className="text-slate-300">/</span>
        <Link
          href={`${base}/katalogas/${category}`}
          className="hover:text-[var(--color-brand)]"
        >
          {catTitle}
        </Link>
        <span className="text-slate-300">/</span>
        <span className="text-slate-700">{item.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1.7fr_1fr]">
        <div>
          <ProductGallery
            images={gallery}
            alt={item.name}
            light={[
              "varikliai",
              "echolotai",
              "elektriniai-varikliai",
              "aksesuarai",
              "inkaravimo-sistemos",
              "banglentes",
            ].includes(category)}
          />

          {description && (
            <section className="mt-6">
              <h2 className="mb-2 text-lg font-bold text-slate-900">
                {t("product.description")}
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                {description}
              </p>
            </section>
          )}

          {specs.length > 0 && (
            <section className="mt-6">
              <h2 className="mb-3 text-lg font-bold text-slate-900">
                {t("product.specs")}
              </h2>
              <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 sm:grid-cols-2">
                {specs.map(([k, v], i) => (
                  <div key={i} className="flex justify-between gap-3 bg-white px-4 py-2.5">
                    <dt className="text-sm text-slate-500">{k}</dt>
                    <dd className="text-right text-sm font-medium text-slate-800">
                      {v}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </div>

        {/* Informacija */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-brand)]">
            {brand}
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            {item.name}
          </h1>
          <div className="mt-3 flex flex-wrap items-baseline gap-2">
            {oldPrice && (
              <span className="text-lg font-medium text-slate-400 line-through">
                {oldPrice.toLocaleString("lt-LT")} €
              </span>
            )}
            <span className="text-2xl font-bold text-[var(--color-brand)]">
              {eur(price)}
            </span>
            {pct !== null && (
              <span className="rounded bg-red-600 px-2 py-0.5 text-xs font-bold text-white">
                {t("product.sale")} -{pct}%
              </span>
            )}
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
            {category === "varikliai" && item.meta && (
              <div>
                <dt className="text-slate-400">{t("product.power")}</dt>
                <dd className="font-medium text-slate-800">{item.meta}</dd>
              </div>
            )}
            <div>
              <dt className="text-slate-400">{t("product.manufacturer")}</dt>
              <dd className="font-medium text-slate-800">{brand}</dd>
            </div>
            <div>
              <dt className="text-slate-400">{t("product.category")}</dt>
              <dd className="font-medium text-slate-800">{catTitle}</dd>
            </div>
            <div>
              <dt className="text-slate-400">{t("product.photos")}</dt>
              <dd className="font-medium text-slate-800">{gallery.length}</dd>
            </div>
            <div>
              <dt className="text-slate-400">{t("product.availability")}</dt>
              <dd className="font-medium text-slate-800">{t("product.onRequestShort")}</dd>
            </div>
          </dl>

          <div className="mt-6 space-y-2">
            <a
              href={contacts.phoneHref}
              className="block rounded-lg bg-[var(--color-brand)] px-5 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-[var(--color-brand-dark)]"
            >
              {t("product.inquire")}: {contacts.phoneDisplay}
            </a>
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block rounded-lg border border-slate-300 px-5 py-3 text-center text-sm font-semibold text-slate-700 transition-colors hover:border-slate-400"
            >
              {t("model.manufacturerSite")}
            </a>
            <Link
              href={`${base}/kontaktai`}
              className="block text-center text-sm font-medium text-[var(--color-brand)] hover:underline"
            >
              Visi kontaktai →
            </Link>
          </div>
        </aside>
      </div>

      {/* Susiję modeliai */}
      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-bold text-slate-900">
            {t("product.otherModels", { brand })}
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {related.map((r) => (
              <Link
                key={r.name}
                href={`${base}/katalogas/${category}/${itemSlug(r.url)}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                  <BoatImage
                    src={r.image}
                    alt={r.name}
                    fill
                    sizes="25vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-3">
                  <p className="line-clamp-2 text-sm font-medium text-slate-800">
                    {r.name}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[var(--color-brand)]">
                    {eur(r.price)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
