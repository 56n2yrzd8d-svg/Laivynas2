import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/lib/i18n";
import { getT } from "@/lib/i18n/t";
import {
  discounts,
  getDiscountBySlug,
  getItemBrand,
  itemSlug,
  discountPct,
} from "@/lib/data/catalog";
import { contacts } from "@/lib/data/site";
import { catalogSpecs } from "@/lib/data/catalogText";
import ProductGallery from "@/components/catalog/ProductGallery";
import BoatImage from "@/components/ui/BoatImage";

export function generateStaticParams() {
  return discounts.map((d) => ({ slug: itemSlug(d.url) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = getDiscountBySlug(slug);
  return item ? { title: `${item.name} — Laivynas` } : {};
}

const eur = (n: number | null) =>
  n === null ? "Kaina pagal užklausą" : `${n.toLocaleString("lt-LT")} €`;

export default async function DiscountProductPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const t = getT(locale as Locale);
  const item = getDiscountBySlug(slug);
  if (!item) notFound();

  const base = `/${locale}`;
  const brand = getItemBrand(item);
  const pct = discountPct(item);
  const description =
    locale === "en"
      ? `${item.name} — ${brand} at a special price. Limited-time offer through laivynas.lt. Contact us about the exact specification, availability and delivery: ${contacts.emails[0]} or ${contacts.phoneDisplay}.`
      : `${item.name} — ${brand} prekė akcijos kaina. Riboto laiko pasiūlymas per laivynas.lt. Dėl tikslios komplektacijos, prieinamumo ir pristatymo teiraukitės: ${contacts.emails[0]} arba ${contacts.phoneDisplay}.`;

  // Kategorija pagal nuorodą — specifikacijoms.
  const u = item.url.toLowerCase();
  const cat = /elektriniai-varikl/.test(u)
    ? "elektriniai-varikliai"
    : /benzininiai-varikl|varikl/.test(u)
      ? "varikliai"
      : /echolot|navigac/.test(u)
        ? "echolotai"
        : /priekab/.test(u)
          ? "priekabos"
          : /banglent/.test(u)
            ? "banglentes"
            : /stronger|inkar/.test(u)
              ? "inkaravimo-sistemos"
              : /aksesuar/.test(u)
                ? "aksesuarai"
                : /naudota-technika|kateriai|jacht/.test(u)
                  ? "naudoti-laivai"
                  : "";
  const specs = catalogSpecs(cat, slug, item.name, brand, locale, item.meta);

  const related = discounts
    .filter((d) => itemSlug(d.url) !== slug && getItemBrand(d) === brand)
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <nav className="mb-5 flex flex-wrap items-center gap-2 text-sm text-slate-500">
        <Link href={base} className="hover:text-[var(--color-brand)]">
          {t("nav.home")}
        </Link>
        <span className="text-slate-300">/</span>
        <Link href={`${base}/akcijos`} className="hover:text-[var(--color-brand)]">
          {t("nav.sale")}
        </Link>
        <span className="text-slate-300">/</span>
        <span className="text-slate-700">{item.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1.7fr_1fr]">
        <div>
          <ProductGallery images={[item.image]} alt={item.name} light />
          <section className="mt-6">
            <h2 className="mb-2 text-lg font-bold text-slate-900">
              {t("product.description")}
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">{description}</p>
          </section>

          {specs.length > 0 && (
            <section className="mt-6">
              <h2 className="mb-3 text-lg font-bold text-slate-900">
                {t("product.specs")}
              </h2>
              <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 sm:grid-cols-2">
                {specs.map(([k, v], i) => (
                  <div key={i} className="flex justify-between gap-3 bg-white px-4 py-2.5">
                    <dt className="text-sm text-slate-500">{k}</dt>
                    <dd className="text-right text-sm font-medium text-slate-800">{v}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-red-600">
              {t("sale.eyebrow")}
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
              {item.name}
            </h1>
            <div className="mt-3 flex flex-wrap items-baseline gap-2">
              {item.oldPrice && (
                <span className="text-lg font-medium text-slate-400 line-through">
                  {item.oldPrice.toLocaleString("lt-LT")} €
                </span>
              )}
              <span className="text-2xl font-bold text-[var(--color-brand)]">
                {eur(item.price)}
              </span>
              {pct !== null && (
                <span className="rounded bg-red-600 px-2 py-0.5 text-xs font-bold text-white">
                  {t("product.sale")} -{pct}%
                </span>
              )}
            </div>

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
              {t("product.inquire")}
            </Link>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <div className="mt-12">
          <h2 className="mb-4 text-xl font-bold text-slate-900">{t("nav.sale")}</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {related.map((r) => (
              <Link
                key={r.url}
                href={`${base}/akcijos/${itemSlug(r.url)}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-white p-2">
                  <BoatImage
                    src={r.image}
                    alt={r.name}
                    fill
                    sizes="(max-width: 640px) 50vw, 25vw"
                    className="object-contain transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-3">
                  <h3 className="line-clamp-2 text-sm font-medium text-slate-800">
                    {r.name}
                  </h3>
                  <p className="mt-auto pt-2 text-sm font-bold text-[var(--color-brand)]">
                    {eur(r.price)}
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
