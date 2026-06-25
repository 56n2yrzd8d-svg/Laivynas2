import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/lib/i18n";
import { getT } from "@/lib/i18n/t";
import { discounts } from "@/lib/data/catalog";
import CatalogBrowser from "@/components/catalog/CatalogBrowser";

export const metadata = {
  title: "Akcijos — Laivynas",
  description:
    "Visos dabartinės nuolaidos: varikliai, echolotai, laivai, priekabos ir priedai.",
};

export default async function DiscountsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getT(locale as Locale);
  const base = `/${locale}`;

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <nav className="mb-5 flex items-center gap-2 text-sm text-slate-500">
        <Link href={base} className="hover:text-[var(--color-brand)]">
          {t("nav.home")}
        </Link>
        <span className="text-slate-300">/</span>
        <span className="text-slate-700">{t("nav.sale")}</span>
      </nav>

      <header className="mb-8 max-w-2xl">
        <p className="mb-1 inline-flex items-center gap-2 rounded-full bg-red-100 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-red-600">
          {t("sale.eyebrow")}
        </p>
        <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
          {t("sale.title")}
        </h1>
        <p className="mt-2 text-slate-600">
          {t("sale.subtitle", { n: discounts.length })}
        </p>
      </header>

      <CatalogBrowser
        items={discounts}
        fit="contain"
        locale={locale}
        productBase={`${base}/akcijos`}
      />

      <p className="mt-8 text-xs text-slate-400">
        {t("sale.note")}
      </p>
    </div>
  );
}
