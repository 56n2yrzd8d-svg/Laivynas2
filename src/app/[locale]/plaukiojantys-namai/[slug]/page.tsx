import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/lib/i18n";
import { getT } from "@/lib/i18n/t";
import { floatingHomes, getFloatingHome } from "@/lib/data/floatingHomes";
import { contacts } from "@/lib/data/site";
import BoatImage from "@/components/ui/BoatImage";
import ProductGallery from "@/components/catalog/ProductGallery";

export function generateStaticParams() {
  return floatingHomes.map((h) => ({ slug: h.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const h = getFloatingHome(slug);
  return h ? { title: `${h.name} — Laivynas` } : {};
}

export default async function FloatingHomePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const t = getT(locale as Locale);
  const h = getFloatingHome(slug);
  if (!h) notFound();

  const base = `/${locale}`;
  const description = locale === "en" ? h.descriptionEn : h.description;
  const others = floatingHomes.filter((x) => x.slug !== h.slug);

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <nav className="mb-5 flex flex-wrap items-center gap-2 text-sm text-slate-500">
        <Link href={base} className="hover:text-[var(--color-brand)]">
          {t("nav.home")}
        </Link>
        <span className="text-slate-300">/</span>
        <Link href={`${base}/plaukiojantys-namai`} className="hover:text-[var(--color-brand)]">
          {t("fh.title")}
        </Link>
        <span className="text-slate-300">/</span>
        <span className="text-slate-700">{h.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1.7fr_1fr]">
        {/* Nuotrauka + aprašymas */}
        <div>
          <ProductGallery images={h.gallery} alt={h.name} />

          <section className="mt-6">
            <h2 className="mb-2 text-lg font-bold text-slate-900">
              {t("product.description")}
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">{description}</p>
          </section>
        </div>

        {/* Šoninė informacija */}
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-brand)]">
              {t("fh.title")}
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
              {h.name}
            </h1>
            <p className="mt-3 text-2xl font-bold text-[var(--color-brand)]">
              {t("common.priceFrom")} {h.priceFrom.toLocaleString("lt-LT")} €
            </p>

            <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-slate-100 pt-4 text-center">
              {h.specs.map((s) => (
                <div key={s.key}>
                  <dt className="text-[11px] text-slate-400">{t(s.key)}</dt>
                  <dd className="text-sm font-semibold text-slate-800">{s.value}</dd>
                </div>
              ))}
            </dl>

            <a
              href={contacts.phoneHref}
              className="mt-5 block rounded-lg bg-[var(--color-brand)] px-4 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-[var(--color-brand-dark)]"
            >
              {contacts.phoneDisplay}
            </a>
            <Link
              href={`${base}/kontaktai`}
              className="mt-2 block text-center text-sm font-medium text-[var(--color-brand)] hover:underline"
            >
              {t("fh.cta")}
            </Link>
          </div>
        </aside>
      </div>

      {/* Kiti modeliai */}
      {others.length > 0 && (
        <div className="mt-12">
          <h2 className="mb-4 text-xl font-bold text-slate-900">{t("fh.title")}</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((o) => (
              <Link
                key={o.slug}
                href={`${base}/plaukiojantys-namai/${o.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                  <BoatImage
                    src={o.image}
                    alt={o.name}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <h3 className="text-base font-bold text-slate-900">{o.name}</h3>
                  <p className="mt-1 text-sm font-semibold text-[var(--color-brand)]">
                    {t("common.priceFrom")} {o.priceFrom.toLocaleString("lt-LT")} €
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
