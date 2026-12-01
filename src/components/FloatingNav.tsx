"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import Image from "next/image";
import { Menu, RotateCcw, X } from "lucide-react";

const NAV_LINKS = [
  { id: "hero", label: "Beranda" },
  { id: "filosofi", label: "Filosofi" },
  { id: "anggota", label: "Anggota" },
  { id: "program", label: "Program" },
  { id: "jurnal", label: "Jurnal" },
  { id: "lokasi", label: "Lokasi" },
];

interface FloatingNavProps {
  onReplayIntro: () => void;
  memberCount?: number;
}

export function FloatingNav({
  onReplayIntro,
  memberCount = 15,
}: FloatingNavProps) {
  const [activeId, setActiveId] = useState("hero");
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const offset = window.scrollY + window.innerHeight * 0.35;
      for (let i = NAV_LINKS.length - 1; i >= 0; i--) {
        const el = document.getElementById(NAV_LINKS[i].id);
        if (el && el.offsetTop <= offset) {
          setActiveId(NAV_LINKS[i].id);
          break;
        }
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-30 transition-all duration-300 ${
          scrolled
            ? "border-b border-[#0A2416]/10 bg-[#FAF9F5]/88 backdrop-blur-md"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <motion.div
          style={{ scaleX: smoothProgress }}
          className="absolute bottom-0 left-0 right-0 h-[1.5px] origin-left bg-[#DF960A]"
        />

        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          {/* Clean Brand Lockup */}
          <a href="#hero" className="flex items-center gap-2.5">
            <div className="relative h-7 w-7 shrink-0">
              <Image
                src="/images/logo/emblem-full.png"
                alt="Logo KKM Jaya Abinaya"
                fill
                sizes="28px"
                className="object-contain"
              />
            </div>
            <span className="text-sm font-semibold tracking-[-0.02em] text-[#0A2416]">
              Jaya Abinaya
            </span>
          </a>

          {/* Clean Architectural Links */}
          <nav className="hidden md:flex items-center gap-7">
            {NAV_LINKS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={`relative py-1 text-[13px] font-medium transition-colors ${
                    isActive
                      ? "text-[#0A2416]"
                      : "text-[#0A2416]/55 hover:text-[#0A2416]"
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-underline"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#0D4F2E]"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Right Minimal Controls */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onReplayIntro}
              title="Putar ulang animasi pembuka"
              className="hidden sm:inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#0A2416]/60 transition hover:text-[#0A2416]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Intro</span>
            </button>

            <a
              href="#anggota"
              className="hidden md:inline-flex items-center rounded-full bg-[#0A2416] px-4 py-1.5 text-xs font-medium text-[#FAF9F5] transition hover:bg-[#0D4F2E]"
            >
              {memberCount} Anggota
            </a>

            <button
              type="button"
              aria-label="Menu navigasi"
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex md:hidden cursor-pointer h-9 w-9 items-center justify-center rounded-full text-[#0A2416] hover:bg-[#0A2416]/5"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Clean Mobile Full-Width Sheet */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-x-0 top-16 z-30 border-b border-[#0A2416]/10 bg-[#FAF9F5]/98 px-6 py-6 backdrop-blur-xl md:hidden shadow-lg"
          >
            <div className="flex flex-col divide-y divide-[#0A2416]/8">
              {NAV_LINKS.map((item, idx) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between py-3.5 text-base font-medium text-[#0A2416]"
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-xs text-[#0A2416]/40">
                    0{idx + 1}
                  </span>
                </a>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between pt-4 border-t border-[#0A2416]/10">
              <span className="text-xs text-[#0A2416]/55">
                Desa Gadungan · 2026
              </span>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onReplayIntro();
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#0D4F2E]"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Putar Intro
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
