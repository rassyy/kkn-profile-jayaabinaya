"use client";

import { useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { DIVISIONS, type DivisionId } from "@/data/divisions";
import { TEAM_MEMBERS, type TeamMember } from "@/data/team";
import type { SiteSettingsData } from "@/lib/types";
import { LanyardShowcase } from "./LanyardShowcase";
import { MemberDossierModal } from "./MemberDossierModal";

type FilterValue = "all" | DivisionId;

function MemberTileMedia({
  member,
  isActive,
  onDetectCard,
}: {
  member: TeamMember;
  isActive: boolean;
  onDetectCard: (isCard: boolean) => void;
}) {
  const [isCard, setIsCard] = useState(false);

  if (!member.photoFormal) {
    return (
      <div className="flex h-full w-full items-center justify-center p-4">
        <span
          className={`text-3xl sm:text-4xl font-light tracking-[-0.04em] transition-transform duration-300 group-hover:scale-110 ${
            isActive ? "text-[#FAF9F5]" : "text-[#0D4F2E]"
          }`}
        >
          {member.initials}
        </span>
      </div>
    );
  }

  return (
    <Image
      src={member.photoFormal}
      alt={member.name}
      fill
      unoptimized={member.photoFormal.startsWith("/api/uploads/")}
      sizes="(max-width: 640px) 46vw, 230px"
      onLoad={(e) => {
        const img = e.currentTarget;
        const detected =
          img.naturalWidth > 0 && img.naturalHeight / img.naturalWidth >= 1.45;
        setIsCard(detected);
        onDetectCard(detected);
      }}
      className={
        isCard
          ? "object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          : `object-cover transition-all duration-500 group-hover:scale-105 ${
              isActive
                ? "grayscale-0"
                : "grayscale-[20%] group-hover:grayscale-0"
            }`
      }
    />
  );
}

interface SquadSectionProps {
  members?: TeamMember[];
  site?: SiteSettingsData;
}

export function SquadSection({ members, site }: SquadSectionProps) {
  const allMembers = members && members.length > 0 ? members : TEAM_MEMBERS;
  const [activeDivision, setActiveDivision] = useState<FilterValue>("all");
  const [activeMemberId, setActiveMemberId] = useState<string>(
    allMembers[0].id
  );
  const [modalMember, setModalMember] = useState<TeamMember | null>(null);
  const [cardImageMap, setCardImageMap] = useState<Record<string, boolean>>({});
  const gridRef = useRef<HTMLDivElement>(null);

  // Subtle Chroma Spotlight cursor aura across portrait grid
  const rawX = useMotionValue(-400);
  const rawY = useMotionValue(-400);
  const spotX = useSpring(rawX, { stiffness: 220, damping: 28 });
  const spotY = useSpring(rawY, { stiffness: 220, damping: 28 });
  const spotlightBg = useMotionTemplate`radial-gradient(280px circle at ${spotX}px ${spotY}px, rgba(223, 150, 10, 0.14), transparent 72%)`;

  const divisionMap = useMemo(
    () => Object.fromEntries(DIVISIONS.map((d) => [d.id, d])),
    []
  );

  const visibleMembers = useMemo(() => {
    if (activeDivision === "all") return allMembers;
    return allMembers.filter((m) => m.divisionId === activeDivision);
  }, [activeDivision, allMembers]);

  const activeMemberIndex = Math.max(
    0,
    visibleMembers.findIndex((m) => m.id === activeMemberId)
  );
  const activeMember = visibleMembers[activeMemberIndex] ?? visibleMembers[0];
  const activeMemberDivision = divisionMap[activeMember.divisionId];
  const activeFilterDivision =
    activeDivision === "all" ? null : divisionMap[activeDivision];

  const handleFilterChange = (next: FilterValue) => {
    setActiveDivision(next);
    const list =
      next === "all"
        ? allMembers
        : allMembers.filter((m) => m.divisionId === next);
    if (list.length > 0 && !list.some((m) => m.id === activeMemberId)) {
      setActiveMemberId(list[0].id);
    }
  };

  const handlePrev = () => {
    const prevIdx =
      (activeMemberIndex - 1 + visibleMembers.length) % visibleMembers.length;
    setActiveMemberId(visibleMembers[prevIdx].id);
  };

  const handleNext = () => {
    const nextIdx = (activeMemberIndex + 1) % visibleMembers.length;
    setActiveMemberId(visibleMembers[nextIdx].id);
  };

  const handleGridMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !gridRef.current) return;
    const rect = gridRef.current.getBoundingClientRect();
    rawX.set(e.clientX - rect.left);
    rawY.set(e.clientY - rect.top);
  };

  const handleGridLeave = () => {
    rawX.set(-400);
    rawY.set(-400);
  };

  return (
    <section
      id="anggota"
      className="relative border-t border-[#0A2416]/10 bg-[#FAF9F5] py-24 sm:py-32 text-[#0A2416]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Full v4 Heading (without instructional clutter) */}
        <div className="pb-10">
          <span className="font-mono text-xs text-[#0D4F2E]">
            Divisi &amp; Anggota
          </span>
          <h2 className="mt-3 max-w-2xl text-3xl sm:text-5xl font-semibold tracking-[-0.04em] leading-[1.03]">
            Lima belas mahasiswa, lima divisi pengabdian.
          </h2>
        </div>

        {/* Clean Single-Row Horizontal Scrollable Division Filter */}
        <div className="flex items-center gap-x-6 overflow-x-auto border-b border-[#0A2416]/10">
          <button
            type="button"
            onClick={() => handleFilterChange("all")}
            className={`relative shrink-0 cursor-pointer pb-3.5 text-sm transition-colors ${
              activeDivision === "all"
                ? "font-semibold text-[#0A2416]"
                : "text-[#0A2416]/45 hover:text-[#0A2416]"
            }`}
          >
            Semua
            <span className="ml-1.5 font-mono text-[11px] text-[#0A2416]/40">
              {allMembers.length}
            </span>
            {activeDivision === "all" && (
              <motion.span
                layoutId="div-tab-line-v4"
                className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#0A2416]"
              />
            )}
          </button>

          {DIVISIONS.map((div) => {
            const selected = activeDivision === div.id;
            const divCount = allMembers.filter(
              (m) => m.divisionId === div.id
            ).length;
            return (
              <button
                key={div.id}
                type="button"
                onClick={() => handleFilterChange(div.id)}
                className={`relative shrink-0 cursor-pointer pb-3.5 text-sm transition-colors ${
                  selected
                    ? "font-semibold text-[#0A2416]"
                    : "text-[#0A2416]/45 hover:text-[#0A2416]"
                }`}
              >
                {div.name}
                <span className="ml-1.5 font-mono text-[11px] text-[#0A2416]/40">
                  {String(divCount).padStart(2, "0")}
                </span>
                {selected && (
                  <motion.span
                    layoutId="div-tab-line-v4"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#0D4F2E]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Active Division Summary */}
        <AnimatePresence mode="wait">
          {activeFilterDivision && (
            <motion.div
              key={activeFilterDivision.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-[#0A2416]/68"
            >
              <p className="max-w-3xl">
                <strong className="font-semibold text-[#0A2416]">
                  {activeFilterDivision.fullName}
                </strong>{" "}
                — {activeFilterDivision.description}
              </p>
              {activeFilterDivision.id === "pdd" && (
                <Link
                  href="/pdd"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#0D4F2E]/25 bg-[#0D4F2E] px-3.5 py-1.5 text-xs font-medium text-[#FAF9F5] transition hover:bg-[#071C11]"
                >
                  <span>Preview Persona Cut-in PDD</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#DF960A]" />
                </Link>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Split: Sticky React Bits 3D Lanyard (5 cols) + Clean Photo Grid with Chroma Spotlight (7 cols) */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <LanyardShowcase
              member={activeMember}
              division={activeMemberDivision}
              memberIndex={activeMemberIndex}
              totalMembers={visibleMembers.length}
              onPrev={handlePrev}
              onNext={handleNext}
              onOpenDossier={() => setModalMember(activeMember)}
            />
          </div>

          <div
            ref={gridRef}
            onPointerMove={handleGridMove}
            onPointerLeave={handleGridLeave}
            className="relative lg:col-span-7"
          >
            <motion.div
              aria-hidden="true"
              style={{ background: spotlightBg }}
              className="pointer-events-none absolute -inset-3 rounded-[2rem] opacity-90"
            />

            <motion.div
              layout
              className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-6"
            >
              <AnimatePresence mode="popLayout">
                {visibleMembers.map((member) => {
                  const div = divisionMap[member.divisionId];
                  const isActive = member.id === activeMember.id;
                  const isIdCard = Boolean(cardImageMap[member.id]);

                  return (
                    <motion.div
                      key={member.id}
                      layout
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      whileHover={{ y: -4 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      onClick={() => setActiveMemberId(member.id)}
                      role="button"
                      tabIndex={0}
                      aria-label={`${member.name} — ${member.role}`}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setActiveMemberId(member.id);
                        }
                      }}
                      className="group cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0D4F2E]"
                    >
                      <div
                        className={`relative w-full overflow-hidden transition-all duration-300 ${
                          isIdCard
                            ? `aspect-[638/1011] rounded-[14px] ${
                                isActive
                                  ? "ring-2 ring-[#0D4F2E] ring-offset-2 ring-offset-[#FAF9F5] shadow-[0_14px_34px_rgba(7,28,17,0.22)]"
                                  : "shadow-[0_6px_18px_rgba(10,36,22,0.08)] group-hover:shadow-[0_12px_28px_rgba(10,36,22,0.14)]"
                              }`
                            : `aspect-[4/4.8] rounded-2xl border ${
                                isActive
                                  ? "border-[#0A2416] bg-[#071C11] text-[#FAF9F5] shadow-[0_14px_34px_rgba(7,28,17,0.16)]"
                                  : "border-[#0A2416]/10 bg-[#F4F2EC] text-[#0A2416] group-hover:border-[#0A2416]/30"
                              }`
                        }`}
                      >
                        <MemberTileMedia
                          member={member}
                          isActive={isActive}
                          onDetectCard={(detected) => {
                            if (detected && !cardImageMap[member.id]) {
                              setCardImageMap((prev) => ({
                                ...prev,
                                [member.id]: true,
                              }));
                            }
                          }}
                        />

                        {!isIdCard && (
                          <span
                            className={`absolute left-3 top-3 font-mono text-[10px] ${
                              isActive ? "text-[#DF960A]" : "text-[#0A2416]/40"
                            }`}
                          >
                            {div.code}
                          </span>
                        )}

                        <button
                          type="button"
                          aria-label={`Buka detail ${member.name}`}
                          data-cursor="DETAIL"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveMemberId(member.id);
                            setModalMember(member);
                          }}
                          className={`absolute right-2.5 top-2.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition ${
                            isIdCard
                              ? "bg-[#071C11]/75 text-[#FAF9F5] opacity-90 sm:opacity-0 sm:group-hover:opacity-100 hover:bg-[#DF960A] hover:text-[#071C11] backdrop-blur-xs"
                              : isActive
                                ? "bg-[#FAF9F5]/15 text-[#FAF9F5] hover:bg-[#DF960A] hover:text-[#071C11]"
                                : "bg-[#FAF9F5]/80 text-[#0A2416]/55 opacity-85 sm:opacity-0 sm:group-hover:opacity-100 hover:bg-[#0A2416] hover:text-[#FAF9F5]"
                          }`}
                        >
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {!isIdCard && (
                        <div className="mt-2.5 px-0.5">
                          <p className="text-sm font-semibold leading-snug tracking-[-0.015em] text-[#0A2416] line-clamp-1">
                            {member.name}
                          </p>
                          <p className="mt-0.5 text-xs text-[#0A2416]/55 line-clamp-1">
                            {member.role}
                          </p>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          </div>
        </div>
      </div>

      <MemberDossierModal
        member={modalMember}
        division={modalMember ? divisionMap[modalMember.divisionId] : null}
        site={site}
        onClose={() => setModalMember(null)}
      />
    </section>
  );
}
