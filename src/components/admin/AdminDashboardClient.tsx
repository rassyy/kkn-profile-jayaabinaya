"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  ArrowUpRight,
  Camera,
  CheckCircle2,
  ClipboardList,
  LogOut,
  Settings2,
  Users,
  AlertCircle,
} from "lucide-react";
import type { AdminUserPublic, KkmContentPayload } from "@/lib/types";
import { GalleryManager } from "./GalleryManager";
import { TeamManager } from "./TeamManager";
import { ProgramsManager } from "./ProgramsManager";
import { SiteSettingsManager } from "./SiteSettingsManager";

type AdminTab = "gallery" | "team" | "programs" | "settings";

interface AdminDashboardClientProps {
  initialMe: AdminUserPublic;
  initialContent: KkmContentPayload;
  initialUsers: AdminUserPublic[];
}

const TABS: {
  id: AdminTab;
  label: string;
  shortLabel: string;
  icon: typeof Camera;
}[] = [
  { id: "gallery", label: "Jurnal & Galeri", shortLabel: "Galeri", icon: Camera },
  { id: "team", label: "Anggota Tim", shortLabel: "Tim", icon: Users },
  {
    id: "programs",
    label: "Program Kerja",
    shortLabel: "Proker",
    icon: ClipboardList,
  },
  {
    id: "settings",
    label: "Situs & Akun",
    shortLabel: "Situs",
    icon: Settings2,
  },
];

export function AdminDashboardClient({
  initialMe,
  initialContent,
  initialUsers,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("gallery");
  const [me, setMe] = useState<AdminUserPublic>(initialMe);
  const [content, setContent] = useState<KkmContentPayload>(initialContent);
  const [users, setUsers] = useState<AdminUserPublic[]>(initialUsers);
  const [toast, setToast] = useState<{
    message: string;
    type: "ok" | "err";
  } | null>(null);

  const notify = useCallback((message: string, type: "ok" | "err" = "ok") => {
    setToast({ message, type });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3400);
  }, []);

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.refresh();
  };

  // Live metrics
  const filledArchivePhotos = content.bentoArchive.filter(
    (b) => b.imageUrl
  ).length;
  const filledPolaroidPhotos = content.polaroids.filter(
    (p) => p.imageUrl
  ).length;
  const filledFormalPhotos = content.team.filter((m) => m.photoFormal).length;
  const activeOrDonePrograms = content.programs.filter(
    (p) => p.status !== "direncanakan"
  ).length;

  return (
    <div className="min-h-screen bg-[#FAF9F5] pb-24 md:pb-12 text-[#0A2416]">
      {/* Sticky Editorial Top Bar (Matching FloatingNav) */}
      <header className="sticky top-0 z-30 border-b border-[#0A2416]/10 bg-[#FAF9F5]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="relative h-8 w-8 shrink-0">
              <Image
                src="/images/logo/emblem-full.png"
                alt="Logo KKM Jaya Abinaya"
                fill
                sizes="32px"
                className="object-contain"
              />
            </div>
            <div className="leading-tight">
              <span className="block text-sm font-semibold tracking-[-0.02em] text-[#0A2416]">
                Jaya Abinaya
              </span>
              <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#0D4F2E]">
                Admin Control Room
              </span>
            </div>
          </div>

          {/* Desktop Tabs */}
          <nav className="hidden md:flex items-center gap-6">
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative cursor-pointer py-5 text-[13px] font-medium transition-colors ${
                    active
                      ? "text-[#0A2416]"
                      : "text-[#0A2416]/50 hover:text-[#0A2416]"
                  }`}
                >
                  {tab.label}
                  {active && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#0D4F2E]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2.5">
            <a
              href="https://kkmjayaabinaya.my.id"
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1 rounded-full border border-[#0A2416]/15 bg-white px-3.5 py-1.5 text-xs font-medium text-[#0A2416] transition hover:border-[#0A2416]"
            >
              Lihat Web
              <ArrowUpRight className="h-3.5 w-3.5 text-[#DF960A]" />
            </a>

            <div className="hidden lg:flex items-center gap-2 rounded-full bg-[#F3F1EA] px-3 py-1.5 text-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-[#0D4F2E]" />
              <span className="font-medium text-[#0A2416]">
                {me.displayName}
              </span>
            </div>

            <button
              type="button"
              onClick={() => void handleLogout()}
              title="Keluar"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#0A2416]/12 px-3 py-1.5 text-xs font-medium text-[#0A2416]/70 transition hover:border-red-800/30 hover:text-red-800"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 sm:px-6 pt-8">
        {/* Compact Overview Header & Architectural KPI Strip */}
        <section className="border-b border-[#0A2416]/10 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#0D4F2E]">
                Desa Gadungan · {content.site.periodLabel}
              </span>
              <h1 className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[#0A2416]">
                {TABS.find((t) => t.id === activeTab)?.label}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-xs text-[#0A2416]/60">
              <span>
                <strong className="text-[#0A2416]">
                  {filledArchivePhotos + filledPolaroidPhotos}
                </strong>
                /{content.bentoArchive.length + content.polaroids.length} Foto
                Jurnal
              </span>
              <span>
                <strong className="text-[#0A2416]">{filledFormalPhotos}</strong>
                /{content.team.length} Foto Tim
              </span>
              <span>
                <strong className="text-[#0D4F2E]">
                  {activeOrDonePrograms}
                </strong>
                /{content.programs.length} Proker Aktif
              </span>
            </div>
          </div>
        </section>

        {/* Active Module Workspace */}
        <section className="mt-7">
          {activeTab === "gallery" && (
            <GalleryManager
              bentoArchive={content.bentoArchive}
              polaroids={content.polaroids}
              onBentoChange={(bentoArchive) =>
                setContent((prev) => ({ ...prev, bentoArchive }))
              }
              onPolaroidChange={(polaroids) =>
                setContent((prev) => ({ ...prev, polaroids }))
              }
              onNotify={notify}
            />
          )}

          {activeTab === "team" && (
            <TeamManager
              members={content.team}
              onChange={(team) => setContent((prev) => ({ ...prev, team }))}
              onNotify={notify}
            />
          )}

          {activeTab === "programs" && (
            <ProgramsManager
              programs={content.programs}
              routines={content.routines}
              onProgramsChange={(programs) =>
                setContent((prev) => ({ ...prev, programs }))
              }
              onRoutinesChange={(routines) =>
                setContent((prev) => ({ ...prev, routines }))
              }
              onNotify={notify}
            />
          )}

          {activeTab === "settings" && (
            <SiteSettingsManager
              me={me}
              site={content.site}
              users={users}
              onSiteChange={(site) => setContent((prev) => ({ ...prev, site }))}
              onUsersChange={setUsers}
              onMeChange={setMe}
              onNotify={notify}
            />
          )}
        </section>
      </main>

      {/* Mobile Sticky Bottom Tab Bar (for field uploads from phone) */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-[#0A2416]/12 bg-[#FAF9F5]/95 backdrop-blur-lg md:hidden">
        <div className="grid grid-cols-4">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex cursor-pointer flex-col items-center justify-center gap-1 py-3 text-[11px] font-medium transition ${
                  active ? "text-[#0D4F2E]" : "text-[#0A2416]/45"
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${active ? "text-[#DF960A]" : ""}`}
                />
                <span>{tab.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Global Toast Notification */}
      {toast && (
        <div className="fixed bottom-20 md:bottom-6 right-4 left-4 md:left-auto z-50 flex justify-center md:justify-end pointer-events-none">
          <div
            className={`pointer-events-auto inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-medium shadow-xl ${
              toast.type === "err"
                ? "border-red-900/20 bg-red-50 text-red-900"
                : "border-[#0A2416]/15 bg-[#0A2416] text-[#FAF9F5]"
            }`}
          >
            {toast.type === "err" ? (
              <AlertCircle className="h-4 w-4 text-red-700 shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-[#DF960A] shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}
