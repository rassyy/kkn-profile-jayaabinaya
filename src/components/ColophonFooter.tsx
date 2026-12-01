"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUp, Check, Copy, Mail } from "lucide-react";
import { SITE_INFO } from "@/data/site";
import type { SiteSettingsData } from "@/lib/types";
import { Magnetic } from "./Magnetic";

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export function ColophonFooter({ site }: { site?: SiteSettingsData }) {
  const activeSite = site ?? SITE_INFO;
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(activeSite.social.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${activeSite.social.email}`;
    }
  };

  return (
    <footer className="relative border-t border-[#0A2416]/12 bg-[#FAF9F5] pt-24 pb-12 text-[#0A2416]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end border-b border-[#0A2416]/10 pb-16">
          <div className="lg:col-span-8">
            <span className="font-mono text-xs text-[#0D4F2E]">
              KKM Mandiri Integrasi · 2026
            </span>
            <h2 className="mt-3 text-4xl sm:text-6xl font-semibold tracking-[-0.04em] leading-[0.98] text-[#0A2416]">
              Sampai jumpa di{" "}
              <span className="text-[#0D4F2E]">Desa Gadungan.</span>
            </h2>
            <p className="mt-5 max-w-xl text-sm sm:text-base leading-relaxed text-[#0A2416]/65">
              Terima kasih kepada Pemerintah Desa Gadungan, perangkat desa,
              kader posyandu, pelaku UMKM, sekolah, dan seluruh masyarakat
              Kecamatan Wates, Kabupaten Kediri.
            </p>
          </div>

          <div className="lg:col-span-4 flex lg:justify-end">
            <div className="inline-flex items-center gap-6">
              <div className="relative h-16 w-16">
                <Image
                  src="/images/logo/emblem-full.png"
                  alt="Logo KKM Jaya Abinaya"
                  fill
                  loading="eager"
                  sizes="64px"
                  className="object-contain"
                />
              </div>
              <span className="text-xl font-light text-[#0A2416]/25">×</span>
              <div className="relative h-16 w-14">
                <Image
                  src="/images/logo/logo-uin-malang.png"
                  alt="Logo UIN Maulana Malik Ibrahim Malang"
                  fill
                  loading="eager"
                  sizes="56px"
                  className="object-contain"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <a
              href={activeSite.social.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 font-medium text-[#0A2416]/80 transition hover:text-[#0D4F2E]"
            >
              <InstagramIcon className="h-4 w-4 text-[#DF960A]" />
              {activeSite.social.handle}
            </a>

            <span className="text-[#0A2416]/20">·</span>

            <a
              href={activeSite.social.tiktokUrl}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-[#0A2416]/80 transition hover:text-[#0D4F2E]"
            >
              TikTok {activeSite.social.handle}
            </a>

            <span className="text-[#0A2416]/20">·</span>

            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-xs text-[#0A2416]/75 transition hover:text-[#0D4F2E]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#0D4F2E]" />
                  Email tersalin
                </>
              ) : (
                <>
                  <Mail className="h-3.5 w-3.5 text-[#DF960A]" />
                  {activeSite.social.email}
                  <Copy className="h-3 w-3 opacity-45" />
                </>
              )}
            </button>
          </div>

          <Magnetic strength={0.2}>
            <a
              href="#hero"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0A2416]/65 transition hover:text-[#0A2416]"
            >
              Kembali ke atas
              <ArrowUp className="h-3.5 w-3.5" />
            </a>
          </Magnetic>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-t border-[#0A2416]/10 pt-6 font-mono text-[11px] text-[#0A2416]/45">
          <span>
            LP2M {activeSite.institution} · DPL: {activeSite.dpl.name}
          </span>
          <span>Desa Gadungan, Wates, Kediri · 2026</span>
        </div>
      </div>
    </footer>
  );
}
