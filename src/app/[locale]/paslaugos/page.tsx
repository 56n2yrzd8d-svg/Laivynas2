import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/lib/i18n";
import { getT } from "@/lib/i18n/t";
import { services, contacts } from "@/lib/data/site";
import { localizeService } from "@/lib/i18n/content";
import BoatImage from "@/components/ui/BoatImage";

export const metadata = {
  title: "Paslaugos — Laivynas",
  description:
    "Laivų nuoma, servisas, laivavedžių kursai ir plaukiojantys namai.",
};

export default async function ServicesPage({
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
        <span className="text-slate-700">{t("nav.services")}</span>
      </nav>

      <header className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
          {t("svc.title")}
        </h1>
        <p className="mt-2 text-slate-600">
          {t("svc.subtitle")}
        </p>
      </header>

      <div className="grid gap-5 sm:grid-cols-2">
        {services.map((raw) => localizeService(raw, locale as Locale)).map((s) => (
          <Link
            key={s.slug}
            href={`${base}/paslaugos/${s.slug}`}
            className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md"
          >
            <div className="relative aspect-[16/9] overflow-hidden bg-slate-100">
              <BoatImage
                src={s.heroImage}
                alt={s.title}
                fill
                sizes="(max-width: 640px) 100vw, 50vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <span className="absolute left-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-xl shadow">
                {s.icon}
              </span>
            </div>
            <div className="flex flex-1 flex-col p-5">
              <h2 className="text-lg font-bold text-slate-900">{s.title}</h2>
              <p className="mt-1 text-sm text-slate-600">{s.summary}</p>
              <span className="mt-3 inline-block text-sm font-semibold text-[var(--color-brand)]">
                {t("home.learnMore")}
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* Kontaktų juosta */}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-slate-900 px-6 py-5 text-white">
        <div>
          <p className="text-sm text-slate-300">{t("svc.questions")}</p>
          <p className="text-lg font-semibold">{contacts.phoneDisplay}</p>
        </div>
        <Link
          href={`${base}/kontaktai`}
          className="rounded-lg bg-[var(--color-brand)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-brand-dark)]"
        >
          {t("nav.contacts")} →
        </Link>
      </div>
    </div>
  );
}
