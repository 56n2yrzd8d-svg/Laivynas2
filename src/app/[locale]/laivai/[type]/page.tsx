import { notFound } from "next/navigation";
import Link from "next/link";
import {
  allManufacturers,
  type BoatModel,
} from "@/lib/data/manufacturers";
import { isLocale, type Locale } from "@/lib/i18n";
import { getT } from "@/lib/i18n/t";
import { hiddenBoatKeys, boatKey } from "@/lib/data/overrides";
import CatalogBrowser from "@/components/catalog/CatalogBrowser";
import type { CatalogItem } from "@/lib/data/catalog";

export const dynamic = "force-dynamic";

type Entry = { m: string; mName: string; boat: BoatModel };

const allEntries = (): Entry[] => {
  const hidden = hiddenBoatKeys();
  return allManufacturers.flatMap((m) =>
    m.models
      .filter((boat) => !hidden.has(boatKey(m.slug, boat.slug)))
      .map((boat) => ({ m: m.slug, mName: m.name, boat })),
  );
};

// Konsolinis kateris (SC/DC/CC/BSC/BR/WA) — net jei trumpas, tai kateris, ne valtis.
const hasConsole = (b: BoatModel) => /\b(SC|DC|CC|BSC|BR|WA)\b/i.test(b.name);
const isValtis = (b: BoatModel) =>
  (b.lengthM <= 4.6 && !hasConsole(b)) ||
  /Rowboat|Fishing/i.test(b.series) ||
  b.purpose.some((p) => /irklav/i.test(p));

const isAluminum = (b: BoatModel) => /liumin/i.test(b.material);
const isPlastic = (b: BoatModel) => /stiklo|abs/i.test(b.material);

type TypeDef = {
  title: string;
  intro: string;
  filter: (e: Entry) => boolean;
};

const TYPES: Record<string, TypeDef> = {
  "aliumininiai-kateriai": {
    title: "Aliumininiai kateriai",
    intro:
      "Lengvi ir patvarūs aliuminio kateriai žvejybai bei kelionėms — Finval, Alumacraft ir kt.",
    filter: (e) => isAluminum(e.boat) && !isValtis(e.boat),
  },
  "plastikiniai-kateriai": {
    title: "Plastikiniai kateriai",
    intro:
      "Stiklo pluošto ir ABS kateriai laisvalaikiui ir vandens sportui — Axopar, Bayliner, Jeanneau, Galia, Saxdor, Terhi ir kt.",
    filter: (e) => isPlastic(e.boat) && !isValtis(e.boat),
  },
  valtys: {
    title: "Valtys",
    intro: "Kompaktiškos valtys ir irklinės valtys ežerams bei pakrantei.",
    filter: (e) => isValtis(e.boat),
  },
};

export function generateStaticParams() {
  return Object.keys(TYPES).map((type) => ({ type }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ type: string }>;
}) {
  const { type } = await params;
  const def = TYPES[type];
  return def ? { title: `${def.title} — Laivynas`, description: def.intro } : {};
}

export default async function BoatTypePage({
  params,
}: {
  params: Promise<{ locale: string; type: string }>;
}) {
  const { locale, type } = await params;
  if (!isLocale(locale)) notFound();
  const def = TYPES[type];
  if (!def) notFound();
  const t = getT(locale as Locale);
  const tkey: Record<string, string> = {
    "aliumininiai-kateriai": "alu",
    "plastikiniai-kateriai": "plastic",
    valtys: "valtys",
  };
  const title = t("btype." + tkey[type] + ".t");
  const intro = t("btype." + tkey[type] + ".i");

  const entries = allEntries()
    .filter(def.filter)
    .sort((a, b) => b.boat.lengthM - a.boat.lengthM);

  // Pritaikome bendrą filtrą (gamintojas + kaina) kaip motojachtose.
  const items: CatalogItem[] = entries.map(({ m, mName, boat }) => ({
    name: boat.name,
    price: boat.priceEurFrom,
    image: boat.images.hero,
    url: `/${locale}/modelis/${m}/${boat.slug}`,
    meta: mName,
  }));

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <nav className="mb-5 flex items-center gap-2 text-sm text-slate-500">
        <Link href={`/${locale}`} className="hover:text-[var(--color-brand)]">
          {t("nav.home")}
        </Link>
        <span className="text-slate-300">/</span>
        <span className="text-slate-700">{title}</span>
      </nav>

      <header className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
          {title}
        </h1>
        <p className="mt-2 text-slate-600">{intro}</p>
        <p className="mt-1 text-sm text-slate-400">{t("btype.count", { n: entries.length })}</p>
      </header>

      <CatalogBrowser items={items} internal locale={locale} />
    </div>
  );
}
