"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Globe } from "lucide-react";
import {
  FLAGSHIP_PROGRAMS,
  PROGRAM_STATUS_META,
  ROUTINE_ACTIVITIES,
  WEEKLY_PHASES,
  type FlagshipProgram,
  type RoutineActivity,
} from "@/data/programs";
import { SITE_INFO } from "@/data/site";
import type { SiteSettingsData } from "@/lib/types";

gsap.registerPlugin(ScrollTrigger);

interface ProgramsSectionProps {
  programs?: FlagshipProgram[];
  routines?: RoutineActivity[];
  site?: SiteSettingsData;
}

export function ProgramsSection({
  programs,
  routines,
  site,
}: ProgramsSectionProps) {
  const activePrograms =
    programs && programs.length > 0 ? programs : FLAGSHIP_PROGRAMS;
  const activeRoutines =
    routines && routines.length > 0 ? routines : ROUTINE_ACTIVITIES;
  const activeSite = site ?? SITE_INFO;

  const pinWrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [activeCardIdx, setActiveCardIdx] = useState(0);
  const [selectedWeek, setSelectedWeek] = useState<number>(1);

  const activePhase =
    WEEKLY_PHASES.find((w) => w.week === selectedWeek) ?? WEEKLY_PHASES[0];
  const activeProgramsInWeek = activePrograms.filter((p) =>
    p.weeks.includes(selectedWeek)
  );

  // Desktop GSAP Pinned Horizontal Architectural Columns
  useEffect(() => {
    const pinWrap = pinWrapRef.current;
    const track = trackRef.current;
    if (!pinWrap || !track) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      const getScrollDist = () =>
        Math.max(0, track.scrollWidth - pinWrap.clientWidth + 96);

      const tween = gsap.to(track, {
        x: () => -getScrollDist(),
        ease: "none",
        scrollTrigger: {
          trigger: pinWrap,
          pin: true,
          scrub: 0.9,
          start: "top top",
          end: () => `+=${getScrollDist()}`,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${self.progress})`;
            }
            const idx = Math.min(
              activePrograms.length - 1,
              Math.round(self.progress * (activePrograms.length - 1))
            );
            setActiveCardIdx(idx);
          },
        },
      });

      return () => {
        tween.kill();
      };
    });

    return () => mm.revert();
  }, [activePrograms.length]);

  return (
    <section
      id="program"
      className="relative border-t border-[#0A2416]/10 bg-[#FAF9F5] text-[#0A2416]"
    >
      {/* GSAP Pinned Horizontal Architectural Columns (Full v4 Proportions) */}
      <div
        ref={pinWrapRef}
        className="relative lg:h-screen lg:flex lg:flex-col lg:justify-center overflow-hidden py-24 lg:py-0"
      >
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#0A2416]/12">
            <div>
              <span className="font-mono text-xs text-[#0D4F2E]">
                Program Kerja · 6 Minggu
              </span>
              <h2 className="mt-3 text-3xl sm:text-5xl font-semibold tracking-[-0.04em] leading-[1.03]">
                Enam pilar pengabdian nyata.
              </h2>
            </div>

            <span className="font-mono text-xs font-medium text-[#0A2416]">
              {String(activeCardIdx + 1).padStart(2, "0")} /{" "}
              {String(activePrograms.length).padStart(2, "0")}
            </span>
          </div>

          <div className="hidden lg:block h-[1.5px] w-full bg-[#0A2416]/8 overflow-hidden">
            <div
              ref={progressBarRef}
              style={{ transform: "scaleX(0)" }}
              className="h-full origin-left bg-[#DF960A] will-change-transform"
            />
          </div>
        </div>

        {/* Borderless Architectural Column Track */}
        <div className="mt-10 lg:mt-12 w-full overflow-x-auto lg:overflow-visible px-4 sm:px-6 lg:px-0">
          <div
            ref={trackRef}
            className="flex lg:pl-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))] lg:pr-24 w-max pb-4 lg:pb-0 snap-x snap-mandatory lg:snap-none will-change-transform"
          >
            {activePrograms.map((program, idx) => {
              const statusMeta = PROGRAM_STATUS_META[program.status];
              return (
              <article
                key={program.id}
                className={`snap-start flex shrink-0 flex-col justify-between pr-8 sm:pr-12 ${
                  idx === 0
                    ? "w-[85vw] sm:w-[520px] lg:w-[600px]"
                    : "w-[82vw] sm:w-[390px] lg:w-[430px] border-l border-[#0A2416]/12 pl-8 sm:pl-10"
                }`}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-3 font-mono text-xs">
                    <span className="text-4xl sm:text-5xl font-light tracking-[-0.04em] text-[#0D4F2E]">
                      {program.number}
                    </span>
                    <div className="flex items-center gap-3">
                      <span
                        className={`inline-flex items-center gap-1.5 text-[11px] font-sans font-medium ${statusMeta.textClass}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass} ${
                            statusMeta.pulse ? "animate-pulse" : ""
                          }`}
                        />
                        {statusMeta.label}
                      </span>
                      <span className="text-[#0A2416]/20">·</span>
                      <span className="text-[#0A2416]/45">
                        {program.weeksLabel}
                      </span>
                    </div>
                  </div>

                  <span className="mt-5 block text-xs font-medium text-[#DF960A]">
                    {program.featured
                      ? "Program Unggulan · Digitalisasi"
                      : program.category}
                  </span>

                  <h3 className="mt-1.5 text-xl sm:text-2xl font-semibold tracking-[-0.025em] leading-snug text-[#0A2416]">
                    {program.title}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-[#0A2416]/65">
                    {program.summary}
                  </p>

                  {program.featured ? (
                    <div className="mt-6 border-y border-[#0A2416]/10 py-4">
                      <div className="flex items-center justify-between font-mono text-[11px] text-[#0A2416]/55">
                        <span className="inline-flex items-center gap-1.5 text-[#0A2416]">
                          <Globe className="h-3.5 w-3.5 text-[#DF960A]" />
                          {activeSite.villageWebsiteSlot.plannedDomain}
                        </span>
                        {activeSite.villageWebsiteSlot.url ? (
                          <a
                            href={activeSite.villageWebsiteSlot.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-[#0D4F2E] underline underline-offset-4"
                          >
                            Buka Portal
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        ) : (
                          <span className="text-[#0D4F2E]">Segera hadir</span>
                        )}
                      </div>
                      <p className="mt-2 text-xs text-[#0A2416]/60">
                        Portal Profil Desa · Katalog UMKM Lokal · Berita &amp;
                        Layanan Publik
                      </p>
                    </div>
                  ) : (
                    <ul className="mt-5 space-y-2 border-t border-[#0A2416]/10 pt-4 text-xs sm:text-sm text-[#0A2416]/72">
                      {program.activities.map((a) => (
                        <li key={a} className="flex items-start gap-2.5">
                          <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#DF960A]" />
                          <span>{a}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="mt-8 border-t border-[#0A2416]/10 pt-4 text-xs text-[#0A2416]/50">
                  Sasaran:{" "}
                  <span className="font-medium text-[#0A2416]">
                    {program.targetAudience}
                  </span>
                </div>
              </article>
              );
            })}
          </div>
        </div>
      </div>

      {/* Below Pin: Full v4 6-Week Interactive Timeline + Smooth Sliding Indicator */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 pb-24 sm:pb-32 pt-4 lg:pt-10">
        <div className="border-t border-[#0A2416]/12 pt-12">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <h3 className="text-xl font-semibold tracking-[-0.025em] text-[#0A2416]">
              Linimasa 6 Minggu ({activeSite.periodLabel})
            </h3>
          </div>

          <div className="mt-6 grid grid-cols-3 sm:grid-cols-6 border-y border-[#0A2416]/10 divide-x divide-[#0A2416]/10">
            {WEEKLY_PHASES.map((phase) => {
              const active = selectedWeek === phase.week;
              return (
                <button
                  key={phase.week}
                  type="button"
                  onClick={() => setSelectedWeek(phase.week)}
                  className="relative cursor-pointer px-3 py-4 text-left transition-colors"
                >
                  {active && (
                    <motion.span
                      layoutId="week-active-bg"
                      transition={{ type: "spring", stiffness: 360, damping: 32 }}
                      className="absolute inset-0 bg-[#0A2416]"
                    />
                  )}
                  <span
                    className={`relative z-10 block font-mono text-xs font-medium transition-colors ${
                      active ? "text-[#FAF9F5]" : "text-[#0A2416]"
                    }`}
                  >
                    {phase.label}
                  </span>
                  <span
                    className={`relative z-10 mt-1 block font-mono text-[10px] transition-colors ${
                      active ? "text-[#DF960A]" : "text-[#0A2416]/45"
                    }`}
                  >
                    {phase.dates}
                  </span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={selectedWeek}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="mt-6 flex flex-col md:flex-row md:items-baseline justify-between gap-4"
            >
              <div>
                <span className="font-mono text-[11px] text-[#DF960A]">
                  {activePhase.label} · {activePhase.dates}
                </span>
                <p className="mt-1 text-lg font-semibold text-[#0A2416]">
                  {activePhase.focus}
                </p>
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#0A2416]/70">
                {activeProgramsInWeek.map((p) => (
                  <span key={p.id}>
                    <strong className="font-mono text-[#0D4F2E] mr-1">
                      {p.number}
                    </strong>
                    {p.title}
                  </span>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* 4 Routine Community Devotions */}
        <div className="mt-16 border-t border-[#0A2416]/12 pt-10">
          <span className="font-mono text-xs text-[#0A2416]/45">
            Agenda Rutin Kemasyarakatan · Mg 01 — Mg 06
          </span>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {activeRoutines.map((act) => (
              <div key={act.id}>
                <h4 className="text-sm font-semibold text-[#0A2416]">
                  {act.title}
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-[#0A2416]/60">
                  {act.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
