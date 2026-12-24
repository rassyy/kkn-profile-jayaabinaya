"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { X } from "lucide-react";
import type { TeamMember } from "@/data/team";
import type { Division } from "@/data/divisions";
import { SITE_INFO } from "@/data/site";
import type { SiteSettingsData } from "@/lib/types";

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

interface MemberDossierModalProps {
  member: TeamMember | null;
  division: Division | null;
  site?: SiteSettingsData;
  onClose: () => void;
}

export function MemberDossierModal({
  member,
  division,
  site,
  onClose,
}: MemberDossierModalProps) {
  const activeSite = site ?? SITE_INFO;
  const [mode, setMode] = useState<"formal" | "candid">("formal");
  const [formalIsCard, setFormalIsCard] = useState(false);
  const [candidIsCard, setCandidIsCard] = useState(false);

  useEffect(() => {
    setMode("formal");
    setFormalIsCard(false);
    setCandidIsCard(false);
  }, [member]);

  useEffect(() => {
    if (!member) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [member, onClose]);

  return (
    <AnimatePresence>
      {member && division && (
        <motion.div
          key="dossier-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#071C11]/70 p-4 backdrop-blur-sm"
        >
          <motion.div
            key="dossier-panel"
            role="dialog"
            aria-modal="true"
            aria-label={`Profil ${member.name}`}
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#0A2416]/12 bg-[#FAF9F5] text-[#0A2416] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#0A2416]/10 px-6 py-4">
              <div className="flex items-center gap-3 text-xs">
                <span
                  className="font-mono font-medium"
                  style={{ color: division.accentHex }}
                >
                  {division.code}
                </span>
                <span className="text-[#0A2416]/25">·</span>
                <span className="text-[#0A2416]/65">{division.fullName}</span>
              </div>
              <button
                type="button"
                aria-label="Tutup profil"
                onClick={onClose}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#0A2416]/60 transition hover:bg-[#0A2416]/8 hover:text-[#0A2416]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-7 p-6 sm:p-8">
              <div className="md:col-span-5 flex flex-col gap-3">
                <div
                  className={`relative aspect-[4/4.6] w-full overflow-hidden rounded-2xl ${
                    mode === "candid" && candidIsCard
                      ? "bg-[#071C11]"
                      : "bg-[#F3F1EA]"
                  }`}
                >
                  {mode === "formal" ? (
                    member.photoFormal ? (
                      <Image
                        src={member.photoFormal}
                        alt={member.name}
                        fill
                        unoptimized={member.photoFormal.startsWith("/api/uploads/")}
                        sizes="280px"
                        onLoad={(e) => {
                          const img = e.currentTarget;
                          setFormalIsCard(
                            img.naturalWidth > 0 &&
                              img.naturalHeight / img.naturalWidth >= 1.45
                          );
                        }}
                        className={
                          formalIsCard ? "object-contain p-2" : "object-cover"
                        }
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                        <span
                          className="text-6xl font-light tracking-[-0.04em]"
                          style={{ color: division.accentHex }}
                        >
                          {member.initials}
                        </span>
                        <span className="mt-3 font-mono text-[10px] text-[#0A2416]/45">
                          Slot Foto Formal
                        </span>
                      </div>
                    )
                  ) : member.photoCandid ? (
                    <Image
                      src={member.photoCandid}
                      alt={`${member.name} Candid`}
                      fill
                      unoptimized={member.photoCandid.startsWith("/api/uploads/")}
                      sizes="280px"
                      onLoad={(e) => {
                        const img = e.currentTarget;
                        setCandidIsCard(
                          img.naturalWidth > 0 &&
                            img.naturalHeight / img.naturalWidth >= 1.45
                        );
                      }}
                      className={
                        candidIsCard ? "object-contain p-2" : "object-cover"
                      }
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-[#071C11] p-6 text-center text-[#FAF9F5]">
                      <p className="text-base font-medium leading-snug">
                        &ldquo;{member.candidCaption}&rdquo;
                      </p>
                      <span className="mt-3 font-mono text-[10px] text-[#DF960A]">
                        Slot Foto Candid
                      </span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 rounded-full border border-[#0A2416]/12 bg-[#F3F1EA] p-1 text-xs">
                  <button
                    type="button"
                    onClick={() => setMode("formal")}
                    className={`cursor-pointer rounded-full py-1.5 font-medium transition ${
                      mode === "formal"
                        ? "bg-[#0A2416] text-[#FAF9F5]"
                        : "text-[#0A2416]/60 hover:text-[#0A2416]"
                    }`}
                  >
                    {formalIsCard ? "Depan" : "Formal"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("candid")}
                    className={`cursor-pointer rounded-full py-1.5 font-medium transition ${
                      mode === "candid"
                        ? "bg-[#0A2416] text-[#FAF9F5]"
                        : "text-[#0A2416]/60 hover:text-[#0A2416]"
                    }`}
                  >
                    {candidIsCard || formalIsCard ? "Belakang" : "Candid"}
                  </button>
                </div>
              </div>

              <div className="md:col-span-7 flex flex-col justify-between">
                <div>
                  <p
                    className="text-xs font-medium"
                    style={{ color: division.accentHex }}
                  >
                    {member.role}
                  </p>
                  <h3 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[#0A2416]">
                    {member.name}
                  </h3>

                  <dl className="mt-5 grid grid-cols-2 gap-4 border-y border-[#0A2416]/10 py-4 text-xs">
                    <div>
                      <dt className="text-[#0A2416]/45">NIM</dt>
                      <dd className="mt-0.5 font-mono font-medium text-[#0A2416]">
                        {member.nim}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#0A2416]/45">Program Studi</dt>
                      <dd className="mt-0.5 font-medium text-[#0A2416]">
                        {member.programStudi}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#0A2416]/45">Fokus Peran</dt>
                      <dd className="mt-0.5 font-medium text-[#0A2416]">
                        {member.focusTag}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#0A2416]/45">Lokasi</dt>
                      <dd className="mt-0.5 font-medium text-[#0A2416]">
                        Desa Gadungan, Wates
                      </dd>
                    </div>
                  </dl>

                  <blockquote className="mt-5 text-sm sm:text-base leading-relaxed text-[#0A2416]/75">
                    &ldquo;{member.quote}&rdquo;
                  </blockquote>
                </div>

                <div className="mt-6 flex items-center justify-between pt-4 border-t border-[#0A2416]/10">
                  <a
                    href={
                      member.instagram && member.instagram.startsWith("@")
                        ? `https://instagram.com/${member.instagram.slice(1)}`
                        : activeSite.social.instagramUrl
                    }
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-medium text-[#0A2416] transition hover:text-[#0D4F2E]"
                  >
                    <InstagramIcon className="h-4 w-4 text-[#DF960A]" />
                    {member.instagram ?? activeSite.social.handle}
                  </a>
                  <span className="font-mono text-[10px] text-[#0A2416]/45">
                    UIN Malang · 2026
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
