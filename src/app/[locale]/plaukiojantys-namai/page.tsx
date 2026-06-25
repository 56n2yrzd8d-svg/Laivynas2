import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/lib/i18n";
import { getT } from "@/lib/i18n/t";
import FloatingHomes from "@/components/floating/FloatingHomes";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = getT(locale as Locale);
  return { title: `${t("fh.title")} — Laivynas`, description: t("fh.intro") };
}

export default async function FloatingHomesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getT(locale as Locale);
  const base = `/${locale}`;

  return (
    <div>
      <nav className="mx-auto flex max-w-6xl items-center gap-2 px-5 pt-8 text-sm text-slate-500">
        <Link href={base} className="hover:text-[var(--color-brand)]">
          {t("nav.home")}
        </Link>
        <span className="text-slate-300">/</span>
        <span className="text-slate-700">{t("fh.title")}</span>
      </nav>

      <FloatingHomes locale={locale} />
    </div>
  );
}
