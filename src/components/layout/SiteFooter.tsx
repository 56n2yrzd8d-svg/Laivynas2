import Link from "next/link";
import { allManufacturers } from "@/lib/data/manufacturers";
import { getT } from "@/lib/i18n/t";
import type { Locale } from "@/lib/i18n";

export default function SiteFooter({ locale }: { locale: string }) {
  const base = `/${locale}`;
  const t = getT(locale as Locale);
  return (
    <footer className="mt-16 border-t border-slate-800 bg-slate-900 text-slate-300">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href={base} className="flex items-center gap-2.5" aria-label={t("a11y.home")}>
            {/* Mėlynas skydas */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://laivynas.lt/static/img/logo.gif"
              alt=""
              className="h-10 w-10 rounded object-contain"
            />
            {/* Pavadinimo logotipas (baltas — tamsiam fonui) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/laivynas-wordmark-white.svg"
              alt={t("a11y.wordmark")}
              className="h-8 w-auto"
            />
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            {t("footer.tagline")}
          </p>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-white">{t("nav.manufacturers")}</h3>
          <ul className="flex flex-col gap-2 text-sm text-slate-400">
            {allManufacturers.slice(0, 6).map((m) => (
              <li key={m.slug}>
                <Link
                  href={`${base}/gamintojai/${m.slug}`}
                  className="hover:text-white"
                >
                  {m.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-white">{t("nav.catalog")}</h3>
          <ul className="flex flex-col gap-2 text-sm text-slate-400">
            <li>
              <Link href={`${base}/katalogas`} className="hover:text-white">
                {t("footer.fullCatalog")}
              </Link>
            </li>
            <li>
              <Link href={`${base}/laivai`} className="hover:text-white">
                {t("nav.boats")}
              </Link>
            </li>
            <li>
              <Link href={`${base}/katalogas/motojachtos`} className="hover:text-white">
                {t("nav.motoryachts")}
              </Link>
            </li>
            <li>
              <Link href={`${base}/katalogas/varikliai`} className="hover:text-white">
                {t("nav.engines")}
              </Link>
            </li>
            <li>
              <Link href={`${base}/katalogas/echolotai`} className="hover:text-white">
                {t("nav.fishfinders")}
              </Link>
            </li>
            <li>
              <Link href={`${base}/katalogas/priekabos`} className="hover:text-white">
                {t("nav.trailers")}
              </Link>
            </li>
            <li>
              <Link href={`${base}/paslaugos`} className="hover:text-white">
                {t("nav.services")}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-white">{t("nav.contacts")}</h3>
          <ul className="flex flex-col gap-2 text-sm text-slate-400">
            <li>
              <a href="tel:+37069982555" className="hover:text-white">
                +370 6 998 2555
              </a>
            </li>
            <li>
              <a href="mailto:laivynas@laivynas.lt" className="hover:text-white">
                laivynas@laivynas.lt
              </a>
            </li>
            <li>Ukmergės 123a, Vilnius</li>
            <li>
              <Link href={`${base}/kontaktai`} className="font-medium text-white hover:underline">
                {t("footer.contactsPage")}
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-800">
        <div className="mx-auto max-w-6xl px-5 py-4 text-xs text-slate-500">
          © {new Date().getFullYear()} Laivynas · {t("footer.copyright")}
        </div>
      </div>
    </footer>
  );
}
