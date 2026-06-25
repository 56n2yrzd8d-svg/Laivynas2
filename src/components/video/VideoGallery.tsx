"use client";

import { useEffect, useState } from "react";
import { LiquidLinkButton } from "@/components/ui/liquid-link-button";
import { getT } from "@/lib/i18n/t";
import type { Locale } from "@/lib/i18n";

const CHANNEL = "https://www.youtube.com/@SiandienKimbaHD";

type Video = { id: string; title: string };

type V = { id: string; title: string; titleEn: string };
const VIDEOS: V[] = [
  { id: "wcXqQCfZOEc", title: "Finval Evo 475 ir Rangy 510 — 9.9 AG variklio testas", titleEn: "Finval Evo 475 & Rangy 510 — 9.9 hp engine test" },
  { id: "ixcSmlvcr0A", title: "Kateriai su kabina — apžvalga", titleEn: "Cabin boats — review" },
  { id: "IeAq13ZtQwM", title: "Alumacraft V16 — aliuminio valtis", titleEn: "Alumacraft V16 — aluminium boat" },
];

export default function VideoGallery({ locale = "lt" }: { locale?: string }) {
  const t = getT(locale as Locale);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    if (!activeId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveId(null);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [activeId]);

  return (
    <section className="bg-slate-950">
      <div className="mx-auto max-w-6xl px-5 py-14">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-sky-300/80">
              {t("video.eyebrow")}
            </p>
            <h2 className="text-2xl font-bold text-white sm:text-3xl">
              {t("video.title")}
            </h2>
            <p className="mt-2 max-w-xl text-sm text-slate-300">{t("video.subtitle")}</p>
          </div>
          <LiquidLinkButton
            href={CHANNEL}
            size="lg"
            className="font-semibold text-white"
          >
            {t("video.all")}
          </LiquidLinkButton>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {VIDEOS.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setActiveId(v.id)}
              className="group flex flex-col overflow-hidden rounded-xl bg-white/[0.04] text-left ring-1 ring-white/10 transition hover:ring-sky-400/50"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-black">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`}
                  alt={v.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  loading="lazy"
                />
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="grid h-14 w-14 place-items-center rounded-full bg-red-600/90 text-white shadow-lg ring-4 ring-white/15 transition-transform group-hover:scale-110">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </span>
                </span>
              </div>
              <p className="px-4 py-3 text-sm font-medium text-white">
                {locale === "en" ? v.titleEn : v.title}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* VAIZDO ĮRAŠO LANGAS (modalas) */}
      {activeId && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setActiveId(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="relative w-full max-w-4xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveId(null)}
              aria-label={t("a11y.close")}
              className="absolute -top-10 right-0 text-2xl text-white/80 transition-colors hover:text-white"
            >
              ✕
            </button>
            <div className="relative aspect-video w-full overflow-hidden rounded-xl ring-1 ring-white/15">
              <iframe
                className="absolute inset-0 h-full w-full"
                src={`https://www.youtube.com/embed/${activeId}?autoplay=1&rel=0`}
                title="Šiandien Kimba TV"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
