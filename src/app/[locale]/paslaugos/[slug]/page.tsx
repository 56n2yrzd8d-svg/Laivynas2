import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/lib/i18n";
import { getT } from "@/lib/i18n/t";
import { services, getService } from "@/lib/data/site";
import { localizeService } from "@/lib/i18n/content";
import BoatImage from "@/components/ui/BoatImage";

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const s = getService(slug);
  return s ? { title: `${s.title} — Laivynas`, description: s.summary } : {};
}

export default async function ServicePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const t = getT(locale as Locale);
  const raw = getService(slug);
  if (!raw) notFound();
  const service = localizeService(raw, locale as Locale);
  const base = `/${locale}`;
  const others = services.filter((s) => s.slug !== service.slug).map((o) => localizeService(o, locale as Locale));

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <nav className="mb-5 flex items-center gap-2 text-sm text-slate-500">
        <Link href={base} className="hover:text-[var(--color-brand)]">
          {t("nav.home")}
        </Link>
        <span className="text-slate-300">/</span>
        <Link href={`${base}/paslaugos`} className="hover:text-[var(--color-brand)]">
          {t("nav.services")}
        </Link>
        <span className="text-slate-300">/</span>
        <span className="text-slate-700">{service.title}</span>
      </nav>

      {/* Hero */}
      <div className="relative overflow-hidden rounded-2xl">
        <div className="relative aspect-[21/9] w-full bg-slate-200">
          <BoatImage
            src={service.heroImage}
            alt={service.title}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/30 to-transparent" />
        </div>
        <div className="absolute bottom-0 left-0 p-6">
          <span className="text-3xl">{service.icon}</span>
          <h1 className="mt-1 text-3xl font-bold text-white sm:text-4xl">
            {service.title}
          </h1>
          <p className="mt-1 max-w-xl text-sm text-slate-200">{service.summary}</p>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        {/* Aprašymas */}
        <div>
          <p className="text-base leading-relaxed text-slate-700">
            {service.intro}
          </p>
          <ul className="mt-6 space-y-2">
            {service.bullets.map((b) => (
              <li key={b} className="flex items-center gap-2 text-sm text-slate-700">
                <span className="text-[var(--color-brand)]">✓</span> {b}
              </li>
            ))}
          </ul>

          {service.gallery.length > 0 && (
            <div className="mt-8 grid grid-cols-3 gap-3">
              {service.gallery.map((g, i) => (
                <div key={i} className="relative aspect-[4/3] overflow-hidden rounded-xl bg-slate-100">
                  <BoatImage
                    src={g}
                    alt={`${service.title} ${i + 1}`}
                    fill
                    sizes="33vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Kontaktų kortelė — atsakingi žmonės šiai paslaugai */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">{service.cta}</h2>
            <p className="mt-1 text-sm text-slate-500">
              {t("svc.responsible")}
            </p>

            <div className="mt-4 space-y-3">
              {service.team.map((m) => (
                <div
                  key={m.name + m.phone}
                  className="rounded-xl border border-slate-200 p-3"
                >
                  <p className="text-sm font-bold text-slate-900">{m.name}</p>
                  <p className="text-xs text-[var(--color-brand)]">{m.role}</p>
                  <a
                    href={`tel:${m.phone.replace(/[^\d+]/g, "")}`}
                    className="mt-1.5 block text-sm font-semibold text-slate-800 hover:text-[var(--color-brand)]"
                  >
                    {m.phone}
                  </a>
                  {m.email && (
                    <a
                      href={`mailto:${m.email}`}
                      className="block text-xs text-slate-500 hover:text-[var(--color-brand)]"
                    >
                      {m.email}
                    </a>
                  )}
                </div>
              ))}
            </div>

            <Link
              href={`${base}/kontaktai`}
              className="mt-4 block text-center text-sm font-medium text-[var(--color-brand)] hover:underline"
            >
              {t("svc.allContacts")}
            </Link>
          </div>
        </aside>
      </div>

      {/* Pasiūlymai (pvz. laivų nuomai) */}
      {service.offers && service.offers.length > 0 && (
        <div className="mt-12">
          <h2 className="mb-4 text-xl font-bold text-slate-900">
            {t("svc.offers")}
          </h2>
          <div className="grid gap-5 sm:grid-cols-3">
            {service.offers.map((o) => (
              <div
                key={o.title}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                  <BoatImage
                    src={o.image}
                    alt={o.title}
                    fill
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover"
                  />
                  <span className="absolute right-2 top-2 rounded-md bg-[var(--color-brand)] px-2 py-1 text-xs font-semibold text-white">
                    {o.price}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <h3 className="text-sm font-bold text-slate-900">{o.title}</h3>
                  <p className="mt-1 text-sm text-slate-500">{o.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Kitos paslaugos */}
      <div className="mt-12">
        <h2 className="mb-4 text-xl font-bold text-slate-900">{t("svc.other")}</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {others.map((s) => (
            <Link
              key={s.slug}
              href={`${base}/paslaugos/${s.slug}`}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 transition-shadow hover:shadow-md"
            >
              <span className="text-2xl">{s.icon}</span>
              <span className="text-sm font-semibold text-slate-800">
                {s.title}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
