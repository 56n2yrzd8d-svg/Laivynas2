import Link from "next/link";
import { notFound } from "next/navigation";
import { getBoatBySlug, type BoatModel } from "@/lib/data/manufacturers";
import { floatingHomes } from "@/lib/data/floatingHomes";
import {
  catalogCategories,
  discounts,
  discountPct,
  itemSlug,
} from "@/lib/data/catalog";
import { isLocale, type Locale } from "@/lib/i18n";
import { getT } from "@/lib/i18n/t";
import { boatHidden } from "@/lib/data/overrides";
import { readSettings, locSetting } from "@/lib/data/settings";
import { heroSlideConfig, catTitleOverride, isCategoryHidden } from "@/lib/data/siteConfig";
import { customCategoryTitles } from "@/lib/data/customCategories";
import { customAsCatItems } from "@/lib/data/customProducts";
import BoatImage from "@/components/ui/BoatImage";

export const dynamic = "force-dynamic";
import HeroSlider from "@/components/hero/HeroSlider";
import { LiquidLinkButton } from "@/components/ui/liquid-link-button";
import YachtShowcase from "@/components/yacht/YachtShowcase";
import VideoGallery from "@/components/video/VideoGallery";
import Partners from "@/components/partners/Partners";

export default async function LandingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const siteSettings = readSettings();
  if (!isLocale(locale)) notFound();
  const t = getT(locale as Locale);

  const base = `/${locale}`;

  // Reprezentacinės kategorijų nuotraukos
  const aluImg =
    getBoatBySlug("finval", "685-sport-angler")?.images.hero ?? "";
  const plasticImg =
    getBoatBySlug("axopar", "axopar-28-open")?.images.hero ?? "";
  const boatImg = getBoatBySlug("linder", "fishing-440")?.images.hero ?? "";
  const yachtImg = catalogCategories.motojachtos.items[0]?.image ?? "";
  // Kategorijos plytelei — brangiausios (didžiausios) prekės nuotrauka.
  const topImage = (key: string) =>
    [...(catalogCategories[key]?.items ?? [])]
      .filter((i) => i.image)
      .sort((a, b) => (b.price ?? 0) - (a.price ?? 0))[0]?.image ?? "";

  const engineImg = topImage("varikliai");
  // Echolotų plytelei — Garmin prekės nuotrauka.
  const fishfinderImg =
    [...catalogCategories.echolotai.items]
      .filter((i) => i.image && i.meta === "Garmin")
      .sort((a, b) => (b.price ?? 0) - (a.price ?? 0))[0]?.image ??
    topImage("echolotai");
  const trailerImg = topImage("priekabos");
  const electricImg = topImage("elektriniai-varikliai");
  const accessoryImg = topImage("aksesuarai");
  const anchorImg = topImage("inkaravimo-sistemos");
  const surfImg = topImage("banglentes");
  const usedImg = topImage("naudoti-laivai");
  const saleImg = discounts.find((d) => d.image)?.image ?? "";

  type Tile = {
    title: string;
    href: string;
    image?: string;
    icon?: string;
    external?: boolean;
  };
  // Plytelės atitinka viršutinę kategorijų juostą (ta pati tvarka ir sąrašas).
  const categories: Tile[] = [
    { title: t("nav.sale"), href: `${base}/akcijos`, image: saleImg, icon: "🏷️" },
    { title: t("nav.motoryachts"), href: `${base}/katalogas/motojachtos`, image: yachtImg },
    { title: t("cat.plasticBoats"), href: `${base}/laivai/plastikiniai-kateriai`, image: plasticImg },
    { title: t("cat.aluBoats"), href: `${base}/laivai/aliumininiai-kateriai`, image: aluImg },
    { title: t("cat.dinghies"), href: `${base}/laivai/valtys`, image: boatImg },
    { title: t("nav.engines"), href: `${base}/katalogas/varikliai`, image: engineImg, icon: "⚙️" },
    { title: t("cattitle.elektriniai-varikliai"), href: `${base}/katalogas/elektriniai-varikliai`, image: electricImg, icon: "🔋" },
    { title: t("nav.fishfinders"), href: `${base}/katalogas/echolotai`, image: fishfinderImg, icon: "📡" },
    { title: t("cattitle.aksesuarai"), href: `${base}/katalogas/aksesuarai`, image: accessoryImg, icon: "🧰" },
    { title: t("nav.trailers"), href: `${base}/katalogas/priekabos`, image: trailerImg, icon: "🚚" },
    { title: t("cattitle.inkaravimo-sistemos"), href: `${base}/katalogas/inkaravimo-sistemos`, image: anchorImg, icon: "⚓" },
    { title: t("cattitle.banglentes"), href: `${base}/katalogas/banglentes`, image: surfImg, icon: "🏄" },
    { title: t("cat.floatingHomes"), href: `${base}/plaukiojantys-namai`, image: floatingHomes[0]?.image, icon: "🏠" },
    { title: t("cattitle.naudoti-laivai"), href: `${base}/katalogas/naudoti-laivai`, image: usedImg, icon: "⛵" },
    // Admin sukurtos kategorijos.
    ...customCategoryTitles(locale).map((c) => ({
      title: c.title,
      href: `${base}/katalogas/${c.slug}`,
      image: customAsCatItems(c.slug)[0]?.image,
      icon: "🆕",
    })),
  ];

  // Admin: kategorijų pavadinimų perrašymas + paslėpimas (pagal /katalogas/<slug>).
  const visibleCategories = categories
    .map((c): Tile | null => {
      const slug = c.href.match(/\/katalogas\/([^/?]+)/)?.[1];
      if (!slug) return c;
      if (isCategoryHidden(slug)) return null;
      const ov = catTitleOverride(slug, locale);
      return ov ? { ...c, title: ov } : c;
    })
    .filter((c): c is Tile => c !== null);

  // Admin: pagrindinio puslapio fono slankiklis.
  const cfgHero = heroSlideConfig();
  const heroSlides = cfgHero.length
    ? cfgHero.map((src) => ({
        type: (/\.mp4($|\?)/i.test(src) ? "video" : "image") as "video" | "image",
        src,
      }))
    : undefined;

  // Populiarūs modeliai
  const popularRefs: [string, string][] = [
    ["finval", "685-sport-angler"],
    ["axopar", "axopar-28-open"],
    ["bayliner", "bayliner-m19"],
    ["jeanneau", "cap-camarat-7-5-wa"],
  ];
  const popular = popularRefs
    .map(([m, s]) => ({ m, boat: getBoatBySlug(m, s) }))
    .filter((x): x is { m: string; boat: BoatModel } => Boolean(x.boat))
    .filter((x) => !boatHidden(x.m, x.boat.slug)); // paslėpti adminu

  const services = [
    { title: t("hsvc.rent.t"), desc: t("hsvc.rent.d"), href: `${base}/paslaugos/laivu-nuoma`, icon: "🛥️" },
    { title: t("hsvc.service.t"), desc: t("hsvc.service.d"), href: `${base}/paslaugos/servisas`, icon: "🔧" },
    { title: t("hsvc.training.t"), desc: t("hsvc.training.d"), href: `${base}/paslaugos/laivavedziu-kursai`, icon: "🎓" },
  ];

  return (
    <div>
      {/* HERO — slankiklis su laivynas.lt video ir nuotraukomis */}
      <HeroSlider slides={heroSlides}>
        <div className="mx-auto w-full max-w-6xl px-5 pb-28">
          <h1 className="max-w-2xl text-2xl font-extrabold leading-[1.1] tracking-tight text-white drop-shadow-lg sm:text-4xl">
            {locSetting(siteSettings, "heroTitle", locale) ?? t("hero.title")}
          </h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-slate-100 drop-shadow">
            {locSetting(siteSettings, "heroSubtitle", locale) ?? t("hero.subtitle")}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <LiquidLinkButton
              href={`${base}/katalogas`}
              size="xl"
              className="font-semibold text-white"
            >
              {t("hero.browse")}
            </LiquidLinkButton>
            <LiquidLinkButton
              href={`${base}/katalogas/motojachtos`}
              size="xl"
              className="font-semibold text-white"
            >
              {t("nav.motoryachts")}
            </LiquidLinkButton>
            <LiquidLinkButton
              href={`${base}/parduotuve`}
              size="xl"
              className="font-semibold text-white"
            >
              {t("eshop.cta")}
            </LiquidLinkButton>
          </div>
        </div>
      </HeroSlider>

      {/* AKCIJOS */}
      <section className="mx-auto max-w-6xl px-5 py-14">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <p className="mb-1 inline-flex items-center gap-2 rounded-full bg-red-100 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-red-600">
              {t("nav.sale")}
            </p>
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              {t("home.saleTitle")}
            </h2>
          </div>
          <Link
            href={`${base}/akcijos`}
            className="text-sm font-medium text-[var(--color-brand)] hover:underline"
          >
            {t("home.saleAll", { n: discounts.length })}
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {discounts.slice(0, 8).map((d) => {
            const pct = discountPct(d);
            const href = `${base}/akcijos/${itemSlug(d.url)}`;
            const inner = (
              <>
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-white p-2">
                  <BoatImage
                    src={d.image}
                    alt={d.name}
                    fill
                    sizes="(max-width:768px) 50vw, 25vw"
                    className="object-contain transition-transform duration-300 group-hover:scale-105"
                  />
                  {pct !== null && (
                    <span className="absolute right-2 top-2 rounded bg-red-600 px-2 py-0.5 text-[11px] font-bold text-white">
                      -{pct}%
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-3">
                  <h3 className="line-clamp-2 text-sm font-medium text-slate-800">
                    {d.name}
                  </h3>
                  <p className="mt-auto pt-2 text-sm">
                    {d.oldPrice && (
                      <span className="mr-1.5 text-slate-400 line-through">
                        {d.oldPrice.toLocaleString("lt-LT")} €
                      </span>
                    )}
                    <span className="font-bold text-red-600">
                      {d.price?.toLocaleString("lt-LT")} €
                    </span>
                  </p>
                </div>
              </>
            );
            const cls =
              "group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md";
            return (
              <Link key={d.name} href={href} className={cls}>
                {inner}
              </Link>
            );
          })}
        </div>
      </section>

      {/* PRABANGI JACHTA — eksterjeras ir interjeras */}
      <YachtShowcase locale={locale} />

      {/* KATEGORIJOS */}
      <section id="kategorijos" className="mx-auto max-w-6xl px-5 py-14 scroll-mt-24">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            {t("home.categories")}
          </h2>
          <Link href={`${base}#partneriai`} className="text-sm font-medium text-[var(--color-brand)] hover:underline">
            {t("home.allManufacturers")}
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {visibleCategories.map((c) => {
            const inner = (
              <>
                {c.image ? (
                  <BoatImage
                    src={c.image}
                    alt={c.title}
                    fill
                    sizes="(max-width:768px) 50vw, 25vw"
                    fallbackClassName="absolute inset-0 bg-slate-200"
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-slate-700 to-slate-900" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/85 via-slate-900/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 p-4">
                  {c.icon && <span className="text-xl">{c.icon}</span>}
                  <span className="text-base font-semibold text-white">
                    {c.title}
                  </span>
                </div>
              </>
            );
            const cls =
              "group relative block aspect-[4/3] overflow-hidden rounded-2xl shadow-sm ring-1 ring-slate-200 transition-shadow hover:shadow-lg";
            return c.external ? (
              <a key={c.title} href={c.href} target="_blank" rel="noopener noreferrer" className={cls}>
                {inner}
              </a>
            ) : (
              <Link key={c.title} href={c.href} className={cls}>
                {inner}
              </Link>
            );
          })}
        </div>
      </section>

      {/* POPULIARŪS MODELIAI */}
      <section className="bg-white py-14">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="mb-6 text-2xl font-bold text-slate-900 sm:text-3xl">
            {t("home.popular")}
          </h2>
          <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
            {popular.map(({ m, boat }) => (
              <Link
                key={boat.id}
                href={`${base}/modelis/${m}/${boat.slug}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                  <BoatImage
                    src={boat.images.hero}
                    alt={boat.name}
                    fill
                    sizes="(max-width:1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <h3 className="text-sm font-semibold text-slate-900">{boat.name}</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {boat.lengthM.toLocaleString("lt-LT")} m · {boat.engineHpMin}–{boat.engineHpMax} {t("unit.hp")}
                  </p>
                  <p className="mt-auto pt-3 text-sm font-semibold text-[var(--color-brand)]">
                    nuo {boat.priceEurFrom.toLocaleString("lt-LT")} €
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* VAIZDO ĮRAŠŲ GALERIJA */}
      <div id="video" className="scroll-mt-24">
        <VideoGallery locale={locale} />
      </div>

      {/* PARTNERIAI IR GAMINTOJAI */}
      <Partners locale={locale} />

      {/* PASLAUGOS */}
      <section className="mx-auto max-w-6xl px-5 py-14">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            {t("nav.services")}
          </h2>
          <Link href={`${base}/paslaugos`} className="text-sm font-medium text-[var(--color-brand)] hover:underline">
            {t("home.servicesAll")}
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {services.map((s) => (
            <Link
              key={s.title}
              href={s.href}
              className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
            >
              <span className="text-3xl">{s.icon}</span>
              <h3 className="mt-3 text-lg font-semibold text-slate-900">
                {s.title}
              </h3>
              <p className="mt-1 text-sm text-slate-500">{s.desc}</p>
              <span className="mt-3 inline-block text-sm font-medium text-[var(--color-brand)]">
                {t("home.learnMore")}
              </span>
            </Link>
          ))}
        </div>
      </section>

    </div>
  );
}
