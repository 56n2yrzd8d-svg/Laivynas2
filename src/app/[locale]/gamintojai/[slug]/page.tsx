import { notFound } from "next/navigation";
import Link from "next/link";
import {
  allManufacturers,
  getManufacturerBySlug,
} from "@/lib/data/manufacturers";
import { isLocale, type Locale } from "@/lib/i18n";
import { getT } from "@/lib/i18n/t";
import { enText } from "@/lib/i18n/content";
import { hiddenBoatKeys, boatKey } from "@/lib/data/overrides";
import { isManufacturerHidden } from "@/lib/data/siteConfig";
import CatalogBrowser from "@/components/catalog/CatalogBrowser";
import BoatImage from "@/components/ui/BoatImage";
import type { CatalogItem } from "@/lib/data/catalog";
import type { BoatModel } from "@/lib/data/manufacturers";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return allManufacturers.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const m = getManufacturerBySlug(slug);
  if (!m) return {};
  return {
    title: `${m.name} — laivų modeliai`,
    description: m.description,
  };
}

export default async function ManufacturerPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();

  const raw = getManufacturerBySlug(slug);
  if (!raw) notFound();
  if (isManufacturerHidden(slug)) notFound(); // išjungta adminu
  const t = getT(locale as Locale);

  // Pašaliname adminu paslėptus modelius.
  const hidden = hiddenBoatKeys();
  const manufacturer = {
    ...raw,
    models: raw.models.filter((b) => !hidden.has(boatKey(slug, b.slug))),
  };

  const lengths = manufacturer.models.map((b) => b.lengthM);
  const minLen = lengths.length ? Math.min(...lengths) : 0;
  const maxLen = lengths.length ? Math.max(...lengths) : 0;

  // Gamintojo modeliai kaip katalogo prekės (su filtru, kaip kategorijoje).
  const items: CatalogItem[] = manufacturer.models.map((b) => ({
    name: b.name,
    price: b.priceEurFrom,
    image: b.images.hero,
    url: `/${locale}/modelis/${slug}/${b.slug}`,
    meta: b.series,
  }));

  // Linder (kaip linder.se/en/boats) — modeliai grupuojami pagal seriją.
  const seriesView = slug === "linder";
  const seriesGroups: { series: string; models: BoatModel[] }[] = [];
  for (const b of manufacturer.models) {
    let g = seriesGroups.find((x) => x.series === b.series);
    if (!g) {
      g = { series: b.series, models: [] };
      seriesGroups.push(g);
    }
    g.models.push(b);
  }
  const eur = (n: number) => `${n.toLocaleString("lt-LT")} €`;

  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <Link
        href={`/${locale}`}
        className="text-sm text-slate-500 transition-colors hover:text-[var(--color-brand)]"
      >
        {t("gam.all")}
      </Link>

      <header className="mb-8 mt-6 max-w-3xl">
        <div className="mb-3 flex items-center gap-3 text-sm text-slate-500">
          <span className="text-2xl leading-none">
            {manufacturer.countryFlag}
          </span>
          <span>{manufacturer.country}</span>
          <span className="text-slate-300">·</span>
          <span>{locale === "en" ? enText(manufacturer.material) : manufacturer.material}</span>
          <span className="text-slate-300">·</span>
          <span>{t("gam.founded", { y: manufacturer.founded })}</span>
        </div>
        <h1 className="text-4xl font-bold text-slate-900">
          {manufacturer.name}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          {locale === "en"
            ? `${manufacturer.name} — ${manufacturer.country} ${enText(manufacturer.material).toLowerCase()} boat manufacturer. ${manufacturer.models.length} models available through laivynas.lt.`
            : manufacturer.description}
        </p>
        <p className="mt-4 text-sm font-medium text-slate-400">
          {t("gam.range", { n: manufacturer.models.length, a: minLen.toLocaleString("lt-LT"), b: maxLen.toLocaleString("lt-LT") })}
        </p>
      </header>

      {seriesView ? (
        <div className="space-y-12">
          {seriesGroups.map((g) => (
            <section key={g.series}>
              <div className="mb-5 flex items-end justify-between border-b border-slate-200 pb-2">
                <h2 className="text-2xl font-bold tracking-tight text-slate-900">{g.series}</h2>
                <span className="text-sm text-slate-400">{g.models.length}</span>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {g.models.map((b) => (
                  <div
                    key={b.slug}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-lg"
                  >
                    <Link href={`/${locale}/modelis/${slug}/${b.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-slate-100">
                      <BoatImage
                        src={b.images.hero}
                        alt={b.name}
                        fill
                        sizes="(max-width: 640px) 100vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </Link>
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="text-lg font-bold text-slate-900">{b.name}</h3>
                      <dl className="mt-3 grid grid-cols-3 gap-2 text-center text-xs text-slate-500">
                        <div>
                          <dt className="text-slate-400">{t("gam.length")}</dt>
                          <dd className="font-semibold text-slate-700">{b.lengthM.toLocaleString("lt-LT")} m</dd>
                        </div>
                        <div>
                          <dt className="text-slate-400">{t("gam.persons")}</dt>
                          <dd className="font-semibold text-slate-700">{b.persons}</dd>
                        </div>
                        <div>
                          <dt className="text-slate-400">{t("unit.hp")}</dt>
                          <dd className="font-semibold text-slate-700">{b.engineHpMin}–{b.engineHpMax}</dd>
                        </div>
                      </dl>
                      <p className="mt-4 text-sm text-slate-400">{t("gam.from")}</p>
                      <p className="-mt-0.5 text-xl font-bold text-slate-900">{eur(b.priceEurFrom)}</p>
                      <div className="mt-4 flex gap-2">
                        <Link
                          href={`/${locale}/modelis/${slug}/${b.slug}`}
                          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-center text-sm font-semibold text-slate-700 transition-colors hover:border-slate-400"
                        >
                          {t("gam.more")}
                        </Link>
                        <Link
                          href={`/${locale}/konfiguruoti/${slug}/${b.slug}`}
                          className="flex-1 rounded-lg bg-[var(--color-brand)] px-3 py-2 text-center text-sm font-semibold text-white transition-colors hover:bg-[var(--color-brand-dark)]"
                        >
                          {t("gam.configure")}
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <CatalogBrowser items={items} internal locale={locale} />
      )}
    </div>
  );
}
