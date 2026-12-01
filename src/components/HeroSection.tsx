"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDownRight, Layers } from "lucide-react";
import { SITE_INFO } from "@/data/site";
import type { SiteSettingsData } from "@/lib/types";
import { Logo3DCanvas } from "./Logo3DCanvas";
import { Magnetic } from "./Magnetic";

gsap.registerPlugin(ScrollTrigger);

function computeStatusLabel(startISO: string, endISO: string) {
  const now = new Date();
  const start = new Date(startISO);
  const end = new Date(endISO);
  const msPerDay = 1000 * 60 * 60 * 24;

  if (now < start) {
    const daysLeft = Math.max(
      1,
      Math.ceil((start.getTime() - now.getTime()) / msPerDay)
    );
    return `H-${daysLeft} · 28 Des 2026`;
  }
  if (now <= end) {
    const dayNum = Math.floor((now.getTime() - start.getTime()) / msPerDay) + 1;
    return `Hari ke-${dayNum} / 39 · Desa Gadungan`;
  }
  return "Arsip 39 Hari · KKM 2026–2027";
}

const HEADLINE_WORDS = ["Jaya", "Abinaya."];

interface HeroSectionProps {
  site?: SiteSettingsData;
  memberCount?: number;
  programCount?: number;
}

export function HeroSection({
  site,
  memberCount = 15,
  programCount = 6,
}: HeroSectionProps) {
  const activeSite = site ?? SITE_INFO;
  const sectionRef = useRef<HTMLElement>(null);
  const scrollProgressRef = useRef<number>(0);
  const [exploded, setExploded] = useState(false);
  const [statusLabel, setStatusLabel] = useState<string>(activeSite.periodLabel);

  useEffect(() => {
    setStatusLabel(
      computeStatusLabel(activeSite.startDateISO, activeSite.endDateISO)
    );
  }, [activeSite.startDateISO, activeSite.endDateISO]);

  // GSAP ScrollTrigger scrubs the 3D Hero logo smoothly as user scrolls down
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom top",
        scrub: 0.6,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative min-h-[92vh] flex flex-col justify-between bg-[#FAF9F5] pt-24 pb-12 sm:pt-28 sm:pb-16 text-[#0A2416]"
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 my-auto">
        {/* Top Metadata Line */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0A2416]/10 pb-4 text-xs text-[#0A2416]/60"
        >
          <div className="flex items-center gap-2.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#DF960A]" />
            <span>KKM Mandiri Integrasi · UIN Maulana Malik Ibrahim Malang</span>
          </div>
          <span className="font-mono text-[11px] text-[#0D4F2E]">
            {statusLabel}
          </span>
        </motion.div>

        {/* Main Open-Canvas Split (Full v4 Proportions) */}
        <div className="mt-10 sm:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
          {/* Left Clean Typography (7 cols) */}
          <div className="lg:col-span-7">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="text-sm font-medium text-[#0D4F2E]"
            >
              Desa Gadungan, Kecamatan Wates, Kabupaten Kediri
            </motion.p>

            <h1 className="mt-4 flex flex-wrap gap-x-4 text-[clamp(3.4rem,9.2vw,7.2rem)] font-bold leading-[0.92] tracking-[-0.045em]">
              {HEADLINE_WORDS.map((word, idx) => (
                <motion.span
                  key={word}
                  initial={{ opacity: 0, y: 26, filter: "blur(10px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{
                    duration: 0.85,
                    delay: 0.1 + idx * 0.12,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={idx === 1 ? "text-[#0D4F2E]" : "text-[#0A2416]"}
                >
                  {word}
                </motion.span>
              ))}
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.3 }}
              className="mt-7 max-w-xl text-base sm:text-lg leading-relaxed text-[#0A2416]/68"
            >
              Lima belas mahasiswa lintas lima divisi hadir mendampingi
              digitalisasi desa, penguatan UMKM, literasi anak, kesehatan, dan
              keselamatan lingkungan Desa Gadungan.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.42 }}
              className="mt-9 flex flex-wrap items-center gap-5"
            >
              <Magnetic>
                <a
                  href="#anggota"
                  data-cursor="ANGGOTA"
                  className="group inline-flex items-center gap-2 rounded-full bg-[#0A2416] px-6 py-3.5 text-sm font-medium text-[#FAF9F5] transition hover:bg-[#0D4F2E]"
                >
                  <span>Kenali 15 Anggota</span>
                  <ArrowDownRight className="h-4 w-4 text-[#DF960A] transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
                </a>
              </Magnetic>

              <a
                href="#filosofi"
                className="text-sm font-medium text-[#0A2416] underline decoration-[#0A2416]/25 underline-offset-8 transition hover:decoration-[#DF960A]"
              >
                Bedah filosofi logo
              </a>
            </motion.div>

            {/* Full v4 Architectural Metrics Row */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.55 }}
              className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-[#0A2416]/10 pt-6 font-mono text-xs text-[#0A2416]/60"
            >
              <span>
                <strong className="text-[#0A2416] font-semibold">
                  {String(memberCount).padStart(2, "0")}
                </strong>{" "}
                Mahasiswa
              </span>
              <span>
                <strong className="text-[#0A2416] font-semibold">05</strong>{" "}
                Divisi
              </span>
              <span>
                <strong className="text-[#0A2416] font-semibold">
                  {String(programCount).padStart(2, "0")}
                </strong>{" "}
                Proker Utama
              </span>
              <span>
                <strong className="text-[#0A2416] font-semibold">39</strong>{" "}
                Hari Pengabdian
              </span>
            </motion.div>
          </div>

          {/* Right Open-Canvas Scroll-Scrubbed Three.js 3D Logo (5 cols) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 flex flex-col items-center"
          >
            <div className="relative w-full">
              <Logo3DCanvas
                exploded={exploded}
                scrollProgressRef={scrollProgressRef}
              />
            </div>

            <div className="-mt-2 flex items-center justify-center">
              <Magnetic strength={0.18}>
                <button
                  type="button"
                  onClick={() => setExploded((v) => !v)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition ${
                    exploded
                      ? "bg-[#0A2416] text-[#FAF9F5]"
                      : "border border-[#0A2416]/15 bg-[#FAF9F5] text-[#0A2416] hover:border-[#0A2416]/40"
                  }`}
                >
                  <Layers className="h-3.5 w-3.5 text-[#DF960A]" />
                  {exploded ? "Satukan Layer" : "Urai Kedalaman 3D"}
                </button>
              </Magnetic>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
