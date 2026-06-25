import { notFound } from "next/navigation";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import { readSettings, locSetting } from "@/lib/data/settings";
import { readSiteConfig } from "@/lib/data/siteConfig";

// Skaitome admin nustatymus (pranešimo juosta ir kt.) vykdymo metu.
export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return [{ locale: DEFAULT_LOCALE }];
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const announcement = locSetting(readSettings(), "announcement", locale);
  const cfg = readSiteConfig();
  const categoryTitles =
    (locale === "en" ? cfg.categoryTitlesEn : cfg.categoryTitlesLt) ?? {};

  return (
    <div className="relative flex min-h-screen flex-col">
      {announcement && (
        <div className="bg-[var(--color-brand)] px-4 py-2 text-center text-sm font-medium text-white">
          {announcement}
        </div>
      )}
      <SiteHeader
        locale={locale}
        categoryTitles={categoryTitles}
        hiddenCategories={cfg.hiddenCategories ?? []}
      />
      <main className="flex-1">{children}</main>
      <SiteFooter locale={locale} />
    </div>
  );
}
