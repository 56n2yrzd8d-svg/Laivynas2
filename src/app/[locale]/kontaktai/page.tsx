import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/lib/i18n";
import { getT } from "@/lib/i18n/t";
import { contacts as rawContacts } from "@/lib/data/site";
import { locContacts } from "@/lib/i18n/content";
import { readSettings } from "@/lib/data/settings";

export const metadata = {
  title: "Kontaktai — Laivynas",
  description: "Katerių salonas LAIVYNAS — pardavimai, servisas, nuoma. Ukmergės 123a, Vilnius.",
};

// Admin gali perrašyti telefoną / el. paštą.
export const dynamic = "force-dynamic";

const tel = (p: string) => `tel:${p.replace(/[^\d+]/g, "")}`;

export default async function ContactsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getT(locale as Locale);
  const contacts = locContacts(rawContacts, locale as Locale);
  const base = `/${locale}`;

  // Admin nustatymų perrašymai (telefonas / el. paštas).
  const s = readSettings();
  const phoneDisplay = s.phone ?? contacts.phoneDisplay;
  const phoneHref = s.phone ? tel(s.phone) : contacts.phoneHref;
  const emails = s.email
    ? [s.email, ...contacts.emails.filter((e) => e !== s.email)]
    : contacts.emails;

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <nav className="mb-5 flex items-center gap-2 text-sm text-slate-500">
        <Link href={base} className="hover:text-[var(--color-brand)]">
          {t("nav.home")}
        </Link>
        <span className="text-slate-300">/</span>
        <span className="text-slate-700">{t("nav.contacts")}</span>
      </nav>

      <header className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
          {t("ct.title")}
        </h1>
        <p className="mt-2 text-slate-600">
          {t("ct.subtitle")}
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
        {/* Pagrindinė info */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              {contacts.company}
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <span className="w-24 shrink-0 text-slate-400">{t("ct.address")}</span>
                <span className="text-slate-700">
                  {contacts.address}
                  <span className="mt-0.5 block text-xs text-slate-400">
                    {contacts.addressNote}
                  </span>
                </span>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-24 shrink-0 text-slate-400">{t("ct.phone")}</span>
                <a
                  href={phoneHref}
                  className="font-semibold text-[var(--color-brand)] hover:underline"
                >
                  {phoneDisplay}
                </a>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-24 shrink-0 text-slate-400">{t("ct.email")}</span>
                <span className="flex flex-col gap-1">
                  {emails.map((e) => (
                    <a
                      key={e}
                      href={`mailto:${e}`}
                      className="font-medium text-slate-800 hover:text-[var(--color-brand)]"
                    >
                      {e}
                    </a>
                  ))}
                </span>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-24 shrink-0 text-slate-400">YouTube</span>
                <a
                  href={contacts.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-700 hover:text-[var(--color-brand)]"
                >
                  Šiandien Kimba TV ↗
                </a>
              </div>
            </dl>
            <p className="mt-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
              {contacts.note}
            </p>
          </div>

          {/* Darbo laikas */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">{t("ct.hours")}</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {contacts.hours.map((h) => (
                <li key={h.day} className="flex justify-between gap-4">
                  <span className="text-slate-600">{h.day}</span>
                  <span className="font-medium text-slate-900">{h.time}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Rekvizitai */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">{t("ct.requisites")}</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">{t("ct.company")}</span>
                <span className="font-medium text-slate-900">{contacts.legal}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">{t("ct.companyCode")}</span>
                <span className="font-medium text-slate-900">{contacts.companyCode}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">{t("ct.vatCode")}</span>
                <span className="font-medium text-slate-900">{contacts.vatCode}</span>
              </div>
            </dl>
          </div>
        </div>

        {/* Žemėlapis */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
          <iframe
            title="LAIVYNAS žemėlapis"
            src={`https://www.google.com/maps?q=${encodeURIComponent(contacts.mapQuery)}&output=embed`}
            className="h-full min-h-[420px] w-full"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>

      {/* Komanda pagal skyrius — su pareigomis */}
      <h2 className="mt-12 mb-5 text-2xl font-bold text-slate-900">
        {t("ct.staff")}
      </h2>
      <div className="space-y-8">
        {contacts.groups.map((g) => (
          <div key={g.title}>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-brand)]">
              {g.title}
            </h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {g.members.map((m) => (
                <div
                  key={m.name + m.phone}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <h4 className="text-base font-bold text-slate-900">{m.name}</h4>
                  <p className="mt-0.5 text-sm font-medium text-[var(--color-brand)]">
                    {m.role}
                  </p>
                  <div className="mt-3 space-y-1 text-sm">
                    <a
                      href={tel(m.phone)}
                      className="block font-medium text-slate-800 hover:text-[var(--color-brand)]"
                    >
                      {m.phone}
                    </a>
                    {m.email && (
                      <a
                        href={`mailto:${m.email}`}
                        className="block text-slate-600 hover:text-[var(--color-brand)]"
                      >
                        {m.email}
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
