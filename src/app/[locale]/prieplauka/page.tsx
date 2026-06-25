import { notFound } from "next/navigation";
import Link from "next/link";
import { allManufacturers } from "@/lib/data/manufacturers";
import { isLocale, type Locale } from "@/lib/i18n";
import { getT } from "@/lib/i18n/t";
import MarinaScene from "@/components/marina/MarinaScene";

export const metadata = {
  title: "Virtuali prieplauka — visi laivai",
  description:
    "Visi Finval, Linder ir Terhi laivai vienoje virtualioje prieplaukoje. Apžiūrėk, palygink ir pasirink.",
};

export default async function MarinaPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getT(locale as Locale);

  const totalBoats = allManufacturers.reduce(
    (sum, m) => sum + m.models.length,
    0,
  );

  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <Link
        href={`/${locale}`}
        className="text-sm text-slate-500 transition-colors hover:text-[var(--color-brand)]"
      >
        {"← "}{t("nav.home")}
      </Link>

      <header className="mb-8 mt-6 max-w-3xl">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-[var(--color-brand)]">
          {t("marina.eyebrow")}
        </p>
        <h1 className="text-4xl font-bold leading-tight text-slate-900">
          {t("marina.h1")}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          {t("marina.intro", { n: totalBoats, m: allManufacturers.length })}
        </p>
      </header>

      <MarinaScene manufacturers={allManufacturers} />
    </div>
  );
}
