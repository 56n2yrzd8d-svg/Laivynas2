import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/lib/i18n";
import { getT } from "@/lib/i18n/t";
import { catalogCategories } from "@/lib/data/catalog";
import { allManufacturers, getBoatBySlug } from "@/lib/data/manufacturers";
import { services } from "@/lib/data/site";
import BoatImage from "@/components/ui/BoatImage";

export const metadata = {
  title: "Katalogas — Laivynas",
  description:
    "Visos kategorijos vienoje vietoje: motojachtos, kateriai, valtys, varikliai, echolotai, priekabos ir paslaugos.",
};

// Brangiausios prekės nuotrauka kategorijos plytelei.
function topImage(key: string, brand?: string): string {
  return (
    [...(catalogCategories[key]?.items ?? [])]
      .filter((i) => i.image && (!brand || i.meta === brand))
      .sort((a, b) => (b.price ?? 0) - (a.price ?? 0))[0]?.image ?? ""
  );
}

export default async function CatalogIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getT(locale as Locale);
  const base = `/${locale}`;

  const totalBoats = allManufacturers.reduce((s, m) => s + m.models.length, 0);

  const tiles = [
    {
      title: t("nav.motoryachts"),
      href: `${base}/katalogas/motojachtos`,
      image: topImage("motojachtos"),
      count: `${catalogCategories.motojachtos.items.length} ${t("common.models")}`,
    },
    {
      title: t("nav.boats"),
      href: `${base}/laivai`,
      image: getBoatBySlug("finval", "685-sport-angler")?.images.hero ?? "",
      count: `${totalBoats} ${t("common.models")}`,
    },
    {
      title: t("nav.engines"),
      href: `${base}/katalogas/varikliai`,
      image: topImage("varikliai"),
      count: `${catalogCategories.varikliai.items.length} ${t("common.models")}`,
    },
    {
      title: t("nav.fishfinders"),
      href: `${base}/katalogas/echolotai`,
      image: topImage("echolotai", "Garmin"),
      count: `${catalogCategories.echolotai.items.length} ${t("common.models")}`,
    },
    {
      title: t("nav.trailers"),
      href: `${base}/katalogas/priekabos`,
      image: topImage("priekabos"),
      count: `${catalogCategories.priekabos.items.length} ${t("common.models")}`,
    },
    {
      title: t("cattitle.elektriniai-varikliai"),
      href: `${base}/katalogas/elektriniai-varikliai`,
      image: topImage("elektriniai-varikliai"),
      count: `${catalogCategories["elektriniai-varikliai"].items.length} ${t("common.models")}`,
    },
    {
      title: t("cattitle.naudoti-laivai"),
      href: `${base}/katalogas/naudoti-laivai`,
      image: topImage("naudoti-laivai"),
      count: `${catalogCategories["naudoti-laivai"].items.length} ${t("common.models")}`,
    },
    {
      title: t("cattitle.aksesuarai"),
      href: `${base}/katalogas/aksesuarai`,
      image: topImage("aksesuarai"),
      count: `${catalogCategories.aksesuarai.items.length} ${t("common.models")}`,
    },
    {
      title: t("cattitle.inkaravimo-sistemos"),
      href: `${base}/katalogas/inkaravimo-sistemos`,
      image: topImage("inkaravimo-sistemos"),
      count: `${catalogCategories["inkaravimo-sistemos"].items.length} ${t("common.models")}`,
    },
    {
      title: t("cattitle.banglentes"),
      href: `${base}/katalogas/banglentes`,
      image: topImage("banglentes"),
      count: `${catalogCategories.banglentes.items.length} ${t("common.models")}`,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <nav className="mb-5 flex items-center gap-2 text-sm text-slate-500">
        <Link href={base} className="hover:text-[var(--color-brand)]">
          {t("nav.home")}
        </Link>
        <span className="text-slate-300">/</span>
        <span className="text-slate-700">{t("nav.catalog")}</span>
      </nav>

      <header className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
          {t("catalog.title")}
        </h1>
        <p className="mt-2 text-slate-600">
          {t("catalog.subtitle")}
        </p>
      </header>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {tiles.map((t) => (
          <Link
            key={t.title}
            href={t.href}
            className="group relative block aspect-[4/3] overflow-hidden rounded-2xl shadow-sm ring-1 ring-slate-200 transition-shadow hover:shadow-lg"
          >
            {t.image ? (
              <BoatImage
                src={t.image}
                alt={t.title}
                fill
                sizes="(max-width: 768px) 50vw, 33vw"
                fallbackClassName="absolute inset-0 bg-slate-200"
                className="object-cover transition-transform duration-500 group-hover:scale-110"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-slate-700 to-slate-900" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/85 via-slate-900/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-4">
              <p className="text-base font-semibold text-white">{t.title}</p>
              <p className="text-xs text-white/70">{t.count}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Paslaugos */}
      <h2 className="mt-12 mb-4 text-xl font-bold text-slate-900">{t("catalog.services")}</h2>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {services.map((s) => (
          <Link
            key={s.slug}
            href={`${base}/paslaugos/${s.slug}`}
            className="flex flex-col items-start gap-2 rounded-xl border border-slate-200 bg-white p-4 transition-shadow hover:shadow-md"
          >
            <span className="text-2xl">{s.icon}</span>
            <span className="text-sm font-semibold text-slate-800">
              {s.title}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
