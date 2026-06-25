import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/lib/i18n";
import { getT } from "@/lib/i18n/t";
import { allManufacturers, getBoatBySlug } from "@/lib/data/manufacturers";
import { hiddenBoatKeys, boatKey } from "@/lib/data/overrides";
import BoatImage from "@/components/ui/BoatImage";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Kateriai ir valtys — Laivynas",
  description:
    "Aliumininiai ir plastikiniai kateriai bei valtys — visi laivų tipai vienoje vietoje.",
};

const isValtis = (lengthM: number, series: string) =>
  lengthM <= 4.6 || /Rowboat|Fishing/i.test(series);

export default async function BoatsIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getT(locale as Locale);
  const base = `/${locale}`;

  const hidden = hiddenBoatKeys();
  const allBoats = allManufacturers.flatMap((m) =>
    m.models.filter((b) => !hidden.has(boatKey(m.slug, b.slug))),
  );
  const aluCount = allBoats.filter(
    (b) => /liumin/i.test(b.material) && !isValtis(b.lengthM, b.series),
  ).length;
  const plasticCount = allBoats.filter(
    (b) => /stiklo|abs/i.test(b.material) && !isValtis(b.lengthM, b.series),
  ).length;
  const valtisCount = allBoats.filter((b) => isValtis(b.lengthM, b.series)).length;

  const types = [
    {
      title: t("cat.aluBoats"),
      href: `${base}/laivai/aliumininiai-kateriai`,
      image: getBoatBySlug("finval", "685-sport-angler")?.images.hero ?? "",
      count: `${aluCount} ${t("common.models")}`,
      desc: t("boats.alu.d"),
    },
    {
      title: t("cat.plasticBoats"),
      href: `${base}/laivai/plastikiniai-kateriai`,
      image: getBoatBySlug("terhi", "480-br")?.images.hero ?? "",
      count: `${plasticCount} ${t("common.models")}`,
      desc: t("boats.plastic.d"),
    },
    {
      title: t("cat.dinghies"),
      href: `${base}/laivai/valtys`,
      image: getBoatBySlug("linder", "fishing-440")?.images.hero ?? "",
      count: `${valtisCount} ${t("common.models")}`,
      desc: t("boats.dinghy.d"),
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <nav className="mb-5 flex items-center gap-2 text-sm text-slate-500">
        <Link href={base} className="hover:text-[var(--color-brand)]">
          {t("nav.home")}
        </Link>
        <span className="text-slate-300">/</span>
        <span className="text-slate-700">{t("nav.boats")}</span>
      </nav>

      <header className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
          {t("boats.title")}
        </h1>
        <p className="mt-2 text-slate-600">
          {t("boats.subtitle")}
        </p>
      </header>

      <div className="grid gap-5 sm:grid-cols-3">
        {types.map((ty) => (
          <Link
            key={ty.title}
            href={ty.href}
            className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
              <BoatImage
                src={ty.image}
                alt={ty.title}
                fill
                sizes="(max-width: 640px) 100vw, 33vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <div className="flex flex-1 flex-col p-5">
              <h2 className="text-lg font-bold text-slate-900">{ty.title}</h2>
              <p className="mt-1 text-sm text-slate-600">{ty.desc}</p>
              <span className="mt-3 text-xs font-medium text-slate-400">
                {ty.count}
              </span>
              <span className="mt-2 inline-block text-sm font-semibold text-[var(--color-brand)]">
                {t("boats.view")}
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* Gamintojai */}
      <h2 className="mt-12 mb-4 text-xl font-bold text-slate-900">{t("boats.manufacturers")}</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5">
        {allManufacturers.map((m) => (
          <Link
            key={m.slug}
            href={`${base}/gamintojai/${m.slug}`}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-center text-sm font-semibold text-slate-800 transition-shadow hover:shadow-md"
          >
            {m.name}
          </Link>
        ))}
      </div>
    </div>
  );
}
