import { notFound } from "next/navigation";
import Link from "next/link";
import {
  allManufacturers,
  getBoatBySlug,
  getManufacturerBySlug,
} from "@/lib/data/manufacturers";
import { isLocale, type Locale } from "@/lib/i18n";
import { getT } from "@/lib/i18n/t";
import { boatContent } from "@/lib/i18n/content";
import { boatImages } from "@/lib/data/galleries";
import { boatOverride, boatHidden, boatKey, filterImages } from "@/lib/data/overrides";
import ProductGallery from "@/components/catalog/ProductGallery";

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
  return { title: `${boat.name} — specifikacijos`, description: boat.description };
}

export default async function ModelPage({
  params,
}: {
  params: Promise<{ locale: string; manufacturer: string; slug: string }>;
}) {
  const { locale, manufacturer, slug } = await params;
  if (!isLocale(locale)) notFound();
  const t = getT(locale as Locale);

  const mfr = getManufacturerBySlug(manufacturer);
  const boat = getBoatBySlug(manufacturer, slug);
  if (!mfr || !boat) notFound();
  if (boatHidden(manufacturer, slug)) notFound(); // paslėpta adminu

  const c = boatContent(boat, locale as Locale);

  // Admin pakeitimai (aprašymas + nuotraukos)
  const ov = boatOverride(manufacturer, slug);
  const description = ov?.description || c.description;
  // Galerija be adminu pašalintų nuotraukų.
  const mergedGallery = filterImages(boatKey(manufacturer, slug), boatImages(boat));
  const gallery = ov?.image ? [ov.image, ...mergedGallery] : mergedGallery;

  const specs: { label: string; value: string }[] = [
    { label: t("model.spec.length"), value: `${boat.lengthM.toLocaleString("lt-LT")} m` },
    { label: t("model.spec.width"), value: `${boat.widthM.toLocaleString("lt-LT")} m` },
    { label: t("model.spec.persons"), value: `${boat.persons}` },
    { label: t("model.spec.engine"), value: `${boat.engineHpMin}–${boat.engineHpMax} ${t("unit.hp")}` },
    { label: t("model.spec.weight"), value: `${boat.weightKg.toLocaleString("lt-LT")} kg` },
    {
      label: t("model.spec.maxLoad"),
      value: `${boat.maxLoadKg.toLocaleString("lt-LT")} kg`,
    },
    { label: t("model.spec.material"), value: c.material },
    { label: t("model.spec.hull"), value: c.hullType },
  ];

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-sm text-slate-500">
        <Link
          href={`/${locale}/gamintojai/${mfr.slug}`}
          className="transition-colors hover:text-[var(--color-brand)]"
        >
          {mfr.name}
        </Link>
        <span className="text-slate-300">/</span>
        <span className="text-slate-700">{boat.name}</span>
      </nav>

      {/* Nuotraukų galerija (kaip motojachtose) */}
      <ProductGallery images={gallery} alt={boat.name} />

      {/* CTA — konfigūruoti / gamintojo svetainė (iškart po nuotraukomis) */}
      <section className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link
          href={`/${locale}/konfiguruoti/${mfr.slug}/${boat.slug}`}
          className="rounded-md bg-[var(--color-brand)] px-6 py-3 text-center text-sm font-medium text-white transition-colors hover:bg-[var(--color-brand-dark)]"
        >
          {t("model.configure")}
        </Link>
        <a
          href={boat.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-md border border-slate-300 px-6 py-3 text-center text-sm font-medium text-slate-700 transition-colors hover:border-slate-400"
        >
          {t("model.manufacturerSite")}
        </a>
      </section>

      {/* Aprašymas */}
      <p className="mt-8 max-w-3xl text-base leading-relaxed text-slate-600">
        {description}
      </p>

      {/* Scenarijai */}
      {c.scenarios.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-2xl font-bold text-slate-900">{t("model.suitable")}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {c.scenarios.map((s, i) => (
              <div
                key={i}
                className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600 shadow-sm"
              >
                {s}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Specifikacijos */}
      <section className="mt-10">
        <h2 className="mb-4 text-2xl font-bold text-slate-900">
          {t("model.specs")}
        </h2>
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 sm:grid-cols-4">
          {specs.map((s) => (
            <div key={s.label} className="bg-white p-4">
              <dt className="text-xs uppercase tracking-wider text-slate-400">
                {s.label}
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-800">
                {s.value}
              </dd>
            </div>
          ))}
        </div>
      </section>

      {/* Savybės */}
      {c.features.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-2xl font-bold text-slate-900">{t("model.features")}</h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {c.features.map((f, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-sm text-slate-600"
              >
                <span className="mt-0.5 font-semibold text-[var(--color-brand)]">
                  ✓
                </span>
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

    </div>
  );
}
