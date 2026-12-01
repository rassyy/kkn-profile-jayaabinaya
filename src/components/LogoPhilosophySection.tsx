"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { MapPin } from "lucide-react";
import {
  LOGO_PHILOSOPHY,
  SITE_INFO,
  type LogoLayerPhilosophy,
} from "@/data/site";

gsap.registerPlugin(ScrollTrigger);

type ActiveLayerId = LogoLayerPhilosophy["id"] | "all";

const ETYMOLOGY_TOKENS: { text: string; accent?: "green" | "gold" }[] = [
  { text: "Terinspirasi" },
  { text: "dari" },
  { text: "visi" },
  { text: "Prabu", accent: "green" },
  { text: "Sri", accent: "green" },
  { text: "Jayabaya", accent: "green" },
  { text: "di" },
  { text: "tanah" },
  { text: "Kediri," },
  { text: "Jaya", accent: "gold" },
  { text: "Abinaya", accent: "gold" },
  { text: "membawa" },
  { text: "langkah" },
  { text: "pengabdian" },
  { text: "terpuji" },
  { text: "demi" },
  { text: "kemajuan" },
  { text: "masyarakat" },
  { text: "Desa", accent: "green" },
  { text: "Gadungan.", accent: "green" },
];

interface ChapterRowProps {
  item: LogoLayerPhilosophy;
  isActive: boolean;
  onActivate: (id: LogoLayerPhilosophy["id"]) => void;
}

function PhilosophyRow({ item, isActive, onActivate }: ChapterRowProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-40% 0px -40% 0px" });

  useEffect(() => {
    if (inView) onActivate(item.id);
  }, [inView, item.id, onActivate]);

  return (
    <motion.div
      ref={ref}
      onClick={() => onActivate(item.id)}
      whileHover={{ x: 4 }}
      transition={{ duration: 0.25 }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onActivate(item.id);
        }
      }}
      className={`cursor-pointer border-b border-[#0A2416]/10 py-9 sm:py-11 transition-opacity duration-500 ${
        isActive ? "opacity-100" : "opacity-35 hover:opacity-75"
      }`}
    >
      <div className="flex items-baseline justify-between gap-4">
        <div className="flex items-baseline gap-4">
          <span className="font-mono text-xs text-[#DF960A]">{item.index}</span>
          <h3 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[#0A2416]">
            {item.title}
          </h3>
        </div>
        <span className="hidden sm:inline font-mono text-[11px] text-[#0A2416]/45">
          {item.subtitle}
        </span>
      </div>

      <p className="mt-4 max-w-xl pl-8 text-sm sm:text-base leading-relaxed text-[#0A2416]/70">
        {item.description}
      </p>

      <p className="mt-2.5 pl-8 text-xs font-medium text-[#0D4F2E]">
        {item.fieldNote}
      </p>
    </motion.div>
  );
}

export function LogoPhilosophySection() {
  const [activeLayer, setActiveLayer] = useState<ActiveLayerId>("gunung");
  const introRef = useRef<HTMLDivElement>(null);
  const locationRef = useRef<HTMLDivElement>(null);

  const activeData =
    activeLayer === "all"
      ? null
      : LOGO_PHILOSOPHY.find((l) => l.id === activeLayer) ?? LOGO_PHILOSOPHY[0];

  useEffect(() => {
    const el = introRef.current;
    const loc = locationRef.current;
    if (!el) return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const words = el.querySelectorAll<HTMLElement>(".filosofi-word");
      gsap.fromTo(
        words,
        { opacity: 0.16, y: 6 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.06,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top 82%",
            end: "bottom 56%",
            scrub: 0.75,
          },
        }
      );

      if (loc) {
        gsap.fromTo(
          loc,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            ease: "power3.out",
            scrollTrigger: {
              trigger: loc,
              start: "top 86%",
              once: true,
            },
          }
        );
      }
    });

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="filosofi"
      className="relative border-t border-[#0A2416]/10 bg-[#FAF9F5] py-24 sm:py-32 text-[#0A2416]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Full v4 Filosofi Nama & Akar Sejarah */}
        <div ref={introRef} className="max-w-4xl pb-16 sm:pb-20">
          <span className="font-mono text-xs text-[#0D4F2E]">
            Filosofi &amp; Akar Nama
          </span>
          <p className="mt-5 text-[clamp(1.6rem,3.8vw,3.1rem)] font-semibold leading-[1.18] tracking-[-0.035em]">
            {ETYMOLOGY_TOKENS.map((tok, i) => (
              <span
                key={i}
                className={`filosofi-word inline-block mr-[0.25em] ${
                  tok.accent === "green"
                    ? "text-[#0D4F2E]"
                    : tok.accent === "gold"
                      ? "text-[#C78306]"
                      : "text-[#0A2416]"
                }`}
              >
                {tok.text}
              </span>
            ))}
          </p>
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6 border-t border-[#0A2416]/10 pt-5 text-sm text-[#0A2416]/65">
            <p>
              <strong className="font-semibold text-[#0A2416]">Jaya</strong> —{" "}
              {SITE_INFO.etymology.sanskritJaya}
            </p>
            <p>
              <strong className="font-semibold text-[#0A2416]">Abinaya</strong>{" "}
              — {SITE_INFO.etymology.sanskritAbinaya}
            </p>
          </div>
        </div>

        {/* Sticky Open-Canvas 4-Layer Logo Anatomy */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start border-t border-[#0A2416]/12 pt-14">
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <div className="flex flex-col items-center">
              <div className="relative aspect-square w-full max-w-[340px]">
                <div className="pointer-events-none absolute inset-3 rounded-full border border-[#0A2416]/8" />

                {LOGO_PHILOSOPHY.map((layer) => {
                  const highlighted =
                    activeLayer === "all" || activeLayer === layer.id;
                  return (
                    <motion.div
                      key={layer.id}
                      animate={{
                        opacity: highlighted ? 1 : 0.13,
                        scale:
                          activeLayer === layer.id
                            ? 1.04
                            : activeLayer === "all"
                              ? 1
                              : 0.97,
                        filter: highlighted
                          ? "grayscale(0%)"
                          : "grayscale(100%)",
                      }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-0"
                    >
                      <Image
                        src={layer.imageSrc}
                        alt={layer.title}
                        fill
                        sizes="340px"
                        className="object-contain"
                      />
                    </motion.div>
                  );
                })}

                <AnimatePresence mode="wait">
                  {activeData && (
                    <motion.span
                      key={activeData.id}
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.5 }}
                      style={{
                        left: `${activeData.calloutPosition.x}%`,
                        top: `${activeData.calloutPosition.y}%`,
                      }}
                      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 z-10 flex h-3.5 w-3.5"
                    >
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#DF960A] opacity-75" />
                      <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-[#FAF9F5] bg-[#0A2416]" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs">
                {LOGO_PHILOSOPHY.map((layer) => {
                  const selected = activeLayer === layer.id;
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      onClick={() => setActiveLayer(layer.id)}
                      className={`cursor-pointer pb-1 transition-colors ${
                        selected
                          ? "border-b border-[#0A2416] font-semibold text-[#0A2416]"
                          : "text-[#0A2416]/45 hover:text-[#0A2416]"
                      }`}
                    >
                      <span className="font-mono text-[10px] mr-1 text-[#DF960A]">
                        {layer.index}
                      </span>
                      {layer.title}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setActiveLayer("all")}
                  className={`cursor-pointer pb-1 transition-colors ${
                    activeLayer === "all"
                      ? "border-b border-[#DF960A] font-semibold text-[#0D4F2E]"
                      : "text-[#0A2416]/45 hover:text-[#0A2416]"
                  }`}
                >
                  Utuh
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 border-t border-[#0A2416]/10 lg:border-t-0">
            {LOGO_PHILOSOPHY.map((item) => (
              <PhilosophyRow
                key={item.id}
                item={item}
                isActive={activeLayer === item.id || activeLayer === "all"}
                onActivate={setActiveLayer}
              />
            ))}
          </div>
        </div>

        {/* Full v4 Location & DPL Strip */}
        <div
          ref={locationRef}
          className="mt-20 grid grid-cols-1 lg:grid-cols-12 gap-10 border-t border-[#0A2416]/12 pt-12"
        >
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#0D4F2E]">
              <MapPin className="h-3.5 w-3.5 text-[#DF960A]" />
              <span>
                {SITE_INFO.village}, {SITE_INFO.subdistrict},{" "}
                {SITE_INFO.regency}
              </span>
            </div>
            <h3 className="mt-3 text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[#0A2416]">
              Pengabdian berbasis potensi lokal di tanah Kediri.
            </h3>
            <p className="mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-[#0A2416]/65">
              {SITE_INFO.etymology.villageSummary}
            </p>
          </div>

          <div className="lg:col-span-5 lg:border-l lg:border-[#0A2416]/12 lg:pl-10 flex items-center justify-between gap-6">
            <div>
              <span className="font-mono text-[11px] text-[#0A2416]/45">
                {SITE_INFO.dpl.role}
              </span>
              <p className="mt-1.5 text-xl font-semibold tracking-[-0.02em] text-[#0A2416]">
                {SITE_INFO.dpl.name}
              </p>
              <p className="mt-1 font-mono text-xs text-[#0A2416]/50">
                NIP. {SITE_INFO.dpl.nip}
              </p>
              <p className="mt-3 text-xs text-[#0A2416]/60">
                {SITE_INFO.institutionShort} · {SITE_INFO.institution}
              </p>
            </div>
            <div className="relative h-16 w-14 shrink-0">
              <Image
                src="/images/logo/logo-uin-malang.png"
                alt="Logo UIN Malang"
                fill
                loading="eager"
                sizes="56px"
                className="object-contain"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
