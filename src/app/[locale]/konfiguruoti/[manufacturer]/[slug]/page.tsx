import { notFound } from "next/navigation";
import Link from "next/link";
import {
  allManufacturers,
  getBoatBySlug,
  getManufacturerBySlug,
} from "@/lib/data/manufacturers";
import { buildConfigGroups } from "@/lib/data/configurator";
import { isLocale, type Locale } from "@/lib/i18n";
import { getT } from "@/lib/i18n/t";
import { boatOverride, effectivePricing, boatHidden } from "@/lib/data/overrides";
import { boatImages } from "@/lib/data/galleries";
import ProductGallery from "@/components/catalog/ProductGallery";
import Configurator from "@/components/configurator/Configurator";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return allManufacturers.flatMap((m) =>
    m.models.map((b) => ({ manufacturer: m.slug, slug: b.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ manufacturer: string; slug: string }>;
}) {
  const { manufacturer, slug } = await params;
  const boat = getBoatBySlug(manufacturer, slug);
  if (!boat) return {};
  return { title: `Konfigūruok ${boat.name}`, description: `Sukomplektuok ${boat.name} su varikliu ir aksesuarais.` };
}

export default async function ConfiguratorPage({
  params,
}: {
  params: Promise<{ locale: string; manufacturer: string; slug: string }>;
}) {
  const { locale, manufacturer, slug } = await params;
  if (!isLocale(locale)) notFound();
  const t = getT(locale as Locale);

  const mfr = getManufacturerBySlug(manufacturer);
  const rawBoat = getBoatBySlug(manufacturer, slug);
  if (!mfr || !rawBoat) notFound();
  if (boatHidden(manufacturer, slug)) notFound(); // paslėpta adminu

  // Admin kainos / nuolaidos pakeitimas atsispindi bazinėje kainoje, sumose ir PDF.
  const ov = boatOverride(manufacturer, slug);
  const eff = effectivePricing(ov, rawBoat.priceEurFrom);
  const boat =
    eff.price != null ? { ...rawBoat, priceEurFrom: eff.price } : rawBoat;

  const groups = buildConfigGroups(boat, { manufacturer });
  const gallery = ov?.image ? [ov.image, ...boatImages(boat)] : boatImages(boat);

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      {/* Breadcrumb */}
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-sm text-slate-500">
        <Link
          href={`/${locale}/gamintojai/${mfr.slug}`}
          className="transition-colors hover:text-[var(--color-brand)]"
        >
          {mfr.name}
        </Link>
        <span className="text-slate-300">/</span>
        <Link
          href={`/${locale}/modelis/${mfr.slug}/${boat.slug}`}
          className="transition-colors hover:text-[var(--color-brand)]"
        >
          {boat.name}
        </Link>
        <span className="text-slate-300">/</span>
        <span className="text-slate-700">{t("cfg.eyebrow")}</span>
      </nav>

      <header className="mb-8 max-w-2xl">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-[var(--color-brand)]">
          {t("cfg.eyebrow")}
        </p>
        <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
          {t("cfg.title", { name: boat.name })}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          {t("cfg.subtitle")} {boat.lengthM.toLocaleString("lt-LT")} m ·{" "}
          {boat.engineHpMin}–{boat.engineHpMax} {t("unit.hp")} · {boat.persons}
        </p>
      </header>

      {gallery.length > 0 && (
        <div className="mb-8">
          <ProductGallery images={gallery} alt={boat.name} />
        </div>
      )}

      <Configurator boat={boat} groups={groups} locale={locale} />
    </div>
  );
}
