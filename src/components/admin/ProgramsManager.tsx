"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import {
  PROGRAM_STATUS_META,
  type FlagshipProgram,
  type ProgramStatus,
  type RoutineActivity,
} from "@/data/programs";

interface ProgramsManagerProps {
  programs: FlagshipProgram[];
  routines: RoutineActivity[];
  onProgramsChange: (next: FlagshipProgram[]) => void;
  onRoutinesChange: (next: RoutineActivity[]) => void;
  onNotify: (msg: string, type?: "ok" | "err") => void;
}

const STATUSES: ProgramStatus[] = ["direncanakan", "berjalan", "selesai"];

type ProgramDraft = {
  id?: string;
  number: string;
  title: string;
  category: string;
  status: ProgramStatus;
  weeks: number[];
  weeksLabel: string;
  summary: string;
  activitiesText: string;
  targetAudience: string;
  featured: boolean;
};

type RoutineDraft = {
  id?: string;
  number: string;
  title: string;
  description: string;
  target: string;
};

export function ProgramsManager({
  programs,
  routines,
  onProgramsChange,
  onRoutinesChange,
  onNotify,
}: ProgramsManagerProps) {
  const [progModal, setProgModal] = useState<ProgramDraft | null>(null);
  const [routineModal, setRoutineModal] = useState<RoutineDraft | null>(null);
  const [saving, setSaving] = useState(false);

  const quickToggleStatus = async (
    prog: FlagshipProgram,
    status: ProgramStatus
  ) => {
    if (prog.status === status) return;
    try {
      const res = await fetch(`/api/admin/programs/${prog.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = (await res.json()) as {
        items?: FlagshipProgram[];
        error?: string;
      };
      if (!res.ok || !data.items) {
        onNotify(data.error || "Gagal mengubah status.", "err");
        return;
      }
      onProgramsChange(data.items);
      onNotify(
        `Status "${prog.title}" diubah ke ${PROGRAM_STATUS_META[status].label}.`
      );
    } catch {
      onNotify("Gagal terhubung ke server.", "err");
    }
  };

  const openNewProgram = () => {
    setProgModal({
      number: String(programs.length + 1).padStart(2, "0"),
      title: "",
      category: "Program Lapangan",
      status: "direncanakan",
      weeks: [1, 2],
      weeksLabel: "Mg 1 — Mg 2",
      summary: "",
      activitiesText: "",
      targetAudience: "Masyarakat Desa Gadungan",
      featured: false,
    });
  };

  const openEditProgram = (p: FlagshipProgram) => {
    setProgModal({
      id: p.id,
      number: p.number,
      title: p.title,
      category: p.category,
      status: p.status,
      weeks: p.weeks,
      weeksLabel: p.weeksLabel,
      summary: p.summary,
      activitiesText: p.activities.join("\n"),
      targetAudience: p.targetAudience,
      featured: Boolean(p.featured),
    });
  };

  const saveProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!progModal) return;
    setSaving(true);

    try {
      const isEdit = Boolean(progModal.id);
      const payload = {
        number: progModal.number,
        title: progModal.title,
        category: progModal.category,
        status: progModal.status,
        weeks: progModal.weeks,
        weeksLabel: progModal.weeksLabel,
        summary: progModal.summary,
        activities: progModal.activitiesText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        targetAudience: progModal.targetAudience,
        featured: progModal.featured,
      };

      const res = await fetch(
        isEdit
          ? `/api/admin/programs/${progModal.id}`
          : "/api/admin/programs",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data = (await res.json()) as {
        items?: FlagshipProgram[];
        error?: string;
      };
      if (!res.ok || !data.items) {
        onNotify(data.error || "Gagal menyimpan program kerja.", "err");
        return;
      }

      onProgramsChange(data.items);
      setProgModal(null);
      onNotify(
        isEdit
          ? "Program kerja diperbarui & langsung live."
          : "Program kerja baru ditambahkan."
      );
    } catch {
      onNotify("Gagal terhubung ke server.", "err");
    } finally {
      setSaving(false);
    }
  };

  const deleteProgram = async (p: FlagshipProgram) => {
    if (!window.confirm(`Hapus program kerja "${p.title}"?`)) return;
    try {
      const res = await fetch(`/api/admin/programs/${p.id}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as {
        items?: FlagshipProgram[];
        error?: string;
      };
      if (!res.ok || !data.items) {
        onNotify(data.error || "Gagal menghapus program kerja.", "err");
        return;
      }
      onProgramsChange(data.items);
      onNotify(`Program "${p.title}" dihapus.`);
    } catch {
      onNotify("Gagal menghapus program kerja.", "err");
    }
  };

  const saveRoutine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!routineModal) return;
    setSaving(true);
    try {
      const isEdit = Boolean(routineModal.id);
      const res = await fetch(
        isEdit
          ? `/api/admin/routines/${routineModal.id}`
          : "/api/admin/routines",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(routineModal),
        }
      );
      const data = (await res.json()) as {
        items?: RoutineActivity[];
        error?: string;
      };
      if (!res.ok || !data.items) {
        onNotify(data.error || "Gagal menyimpan agenda rutin.", "err");
        return;
      }
      onRoutinesChange(data.items);
      setRoutineModal(null);
      onNotify(
        isEdit
          ? "Agenda rutin diperbarui."
          : "Agenda rutin baru ditambahkan."
      );
    } catch {
      onNotify("Gagal terhubung ke server.", "err");
    } finally {
      setSaving(false);
    }
  };

  const deleteRoutine = async (r: RoutineActivity) => {
    if (!window.confirm(`Hapus agenda rutin "${r.title}"?`)) return;
    try {
      const res = await fetch(`/api/admin/routines/${r.id}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as {
        items?: RoutineActivity[];
        error?: string;
      };
      if (!res.ok || !data.items) {
        onNotify(data.error || "Gagal menghapus agenda.", "err");
        return;
      }
      onRoutinesChange(data.items);
      onNotify(`Agenda "${r.title}" dihapus.`);
    } catch {
      onNotify("Gagal menghapus agenda.", "err");
    }
  };

  const toggleWeek = (week: number) => {
    if (!progModal) return;
    const exists = progModal.weeks.includes(week);
    const next = exists
      ? progModal.weeks.filter((w) => w !== week)
      : [...progModal.weeks, week].sort((a, b) => a - b);
    if (next.length === 0) return;
    const label =
      next.length === 1
        ? `Mg ${next[0]}`
        : next.length === 2 && next[1] - next[0] > 1
          ? `Mg ${next[0]} & Mg ${next[1]}`
          : `Mg ${next[0]} — Mg ${next[next.length - 1]}`;
    setProgModal({ ...progModal, weeks: next, weeksLabel: label });
  };

  return (
    <div className="space-y-10">
      {/* FLAGSHIP PROGRAMS */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#0A2416]/10 pb-4">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0D4F2E]">
              Program Kerja Utama ({programs.length})
            </span>
            <p className="mt-0.5 text-xs text-[#0A2416]/55">
              Klik pill status untuk mengubah progres proker secara langsung di
              halaman publik.
            </p>
          </div>
          <button
            type="button"
            onClick={openNewProgram}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#0A2416] px-4 py-2 text-xs font-medium text-[#FAF9F5] transition hover:bg-[#0D4F2E]"
          >
            <Plus className="h-3.5 w-3.5 text-[#DF960A]" />
            Tambah Proker
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {programs.map((prog) => {
            const statusMeta = PROGRAM_STATUS_META[prog.status];
            return (
              <div
                key={prog.id}
                className="flex flex-col justify-between rounded-2xl border border-[#0A2416]/10 bg-white p-5 transition hover:border-[#0A2416]/25"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-2xl font-light text-[#0D4F2E]">
                        {prog.number}
                      </span>
                      <div>
                        <span className="text-[11px] font-medium text-[#DF960A]">
                          {prog.category} · {prog.weeksLabel}
                        </span>
                        <h4 className="text-base font-semibold tracking-[-0.02em] text-[#0A2416]">
                          {prog.title}
                        </h4>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditProgram(prog)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#0A2416]/15 px-2.5 py-1 text-[11px] font-medium text-[#0A2416] hover:border-[#0A2416]"
                      >
                        <Pencil className="h-3 w-3" />
                        Edit
                      </button>
                      <button
                        type="button"
                        aria-label={`Hapus ${prog.title}`}
                        onClick={() => void deleteProgram(prog)}
                        className="inline-flex cursor-pointer items-center justify-center rounded-full border border-red-900/15 p-1.5 text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  <p className="mt-2.5 text-xs leading-relaxed text-[#0A2416]/65">
                    {prog.summary}
                  </p>
                </div>

                {/* Quick 1-click Status Toggle */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#0A2416]/8 pt-3.5">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-medium ${statusMeta.textClass}`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${statusMeta.dotClass} ${
                        statusMeta.pulse ? "animate-pulse" : ""
                      }`}
                    />
                    {statusMeta.label}
                  </span>

                  <div className="inline-flex rounded-full border border-[#0A2416]/12 bg-[#F3F1EA] p-0.5 text-[11px]">
                    {STATUSES.map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => void quickToggleStatus(prog, st)}
                        className={`cursor-pointer rounded-full px-2.5 py-1 font-medium transition ${
                          prog.status === st
                            ? "bg-[#0A2416] text-[#FAF9F5]"
                            : "text-[#0A2416]/55 hover:text-[#0A2416]"
                        }`}
                      >
                        {PROGRAM_STATUS_META[st].label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ROUTINE ACTIVITIES */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#0A2416]/10 pb-4">
          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0D4F2E]">
            Agenda Rutin Kemasyarakatan ({routines.length})
          </span>
          <button
            type="button"
            onClick={() =>
              setRoutineModal({
                number: `R${routines.length + 1}`,
                title: "",
                description: "",
                target: "Masyarakat Desa Gadungan",
              })
            }
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#0A2416]/15 bg-white px-4 py-1.5 text-xs font-medium text-[#0A2416] transition hover:border-[#0A2416]"
          >
            <Plus className="h-3.5 w-3.5 text-[#0D4F2E]" />
            Tambah Agenda Rutin
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {routines.map((r) => (
            <div
              key={r.id}
              className="flex flex-col justify-between rounded-2xl border border-[#0A2416]/10 bg-white p-4"
            >
              <div>
                <span className="font-mono text-[10px] text-[#DF960A]">
                  {r.number} · {r.target}
                </span>
                <h4 className="mt-1 text-sm font-semibold text-[#0A2416]">
                  {r.title}
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-[#0A2416]/60">
                  {r.description}
                </p>
              </div>
              <div className="mt-3 flex items-center justify-end gap-1.5 border-t border-[#0A2416]/8 pt-2.5">
                <button
                  type="button"
                  onClick={() =>
                    setRoutineModal({
                      id: r.id,
                      number: r.number,
                      title: r.title,
                      description: r.description,
                      target: r.target,
                    })
                  }
                  className="cursor-pointer rounded-full border border-[#0A2416]/15 px-2.5 py-1 text-[11px] font-medium hover:border-[#0A2416]"
                >
                  Edit
                </button>
                <button
                  type="button"
                  aria-label={`Hapus ${r.title}`}
                  onClick={() => void deleteRoutine(r)}
                  className="cursor-pointer rounded-full border border-red-900/15 p-1 text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* PROGRAM MODAL */}
      {progModal && (
        <div
          onClick={() => setProgModal(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#071C11]/65 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={saveProgram}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#0A2416]/12 bg-[#FAF9F5] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#0A2416]/10 pb-3">
              <h3 className="text-lg font-semibold tracking-[-0.02em]">
                {progModal.id ? "Edit Program Kerja" : "Tambah Program Kerja"}
              </h3>
              <button
                type="button"
                onClick={() => setProgModal(null)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#0A2416]/60 hover:bg-[#0A2416]/8"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3.5">
              <div className="grid grid-cols-4 gap-3">
                <div>
                  <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
                    No
                  </label>
                  <input
                    type="text"
                    value={progModal.number}
                    onChange={(e) =>
                      setProgModal({ ...progModal, number: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2 font-mono text-sm outline-none focus:border-[#0D4F2E]"
                  />
                </div>
                <div className="col-span-3">
                  <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
                    Judul Program
                  </label>
                  <input
                    type="text"
                    required
                    value={progModal.title}
                    onChange={(e) =>
                      setProgModal({ ...progModal, title: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2 text-sm outline-none focus:border-[#0D4F2E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
                    Kategori
                  </label>
                  <input
                    type="text"
                    value={progModal.category}
                    onChange={(e) =>
                      setProgModal({ ...progModal, category: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2 text-sm outline-none focus:border-[#0D4F2E]"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
                    Status
                  </label>
                  <select
                    value={progModal.status}
                    onChange={(e) =>
                      setProgModal({
                        ...progModal,
                        status: e.target.value as ProgramStatus,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2 text-sm outline-none focus:border-[#0D4F2E]"
                  >
                    {STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {PROGRAM_STATUS_META[st].label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
                  Minggu Pelaksanaan ({progModal.weeksLabel})
                </label>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {[1, 2, 3, 4, 5, 6].map((w) => {
                    const active = progModal.weeks.includes(w);
                    return (
                      <button
                        key={w}
                        type="button"
                        onClick={() => toggleWeek(w)}
                        className={`cursor-pointer rounded-full px-3 py-1 font-mono text-xs transition ${
                          active
                            ? "bg-[#0A2416] text-[#FAF9F5]"
                            : "border border-[#0A2416]/15 bg-white text-[#0A2416]/65"
                        }`}
                      >
                        Mg 0{w}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
                  Ringkasan Program
                </label>
                <textarea
                  rows={3}
                  value={progModal.summary}
                  onChange={(e) =>
                    setProgModal({ ...progModal, summary: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2 text-sm outline-none focus:border-[#0D4F2E]"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
                  Rincian Kegiatan (1 baris = 1 poin)
                </label>
                <textarea
                  rows={4}
                  value={progModal.activitiesText}
                  onChange={(e) =>
                    setProgModal({
                      ...progModal,
                      activitiesText: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2 text-sm outline-none focus:border-[#0D4F2E]"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
                  Sasaran Program
                </label>
                <input
                  type="text"
                  value={progModal.targetAudience}
                  onChange={(e) =>
                    setProgModal({
                      ...progModal,
                      targetAudience: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2 text-sm outline-none focus:border-[#0D4F2E]"
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-[#0A2416]/10 pt-4">
              <button
                type="button"
                onClick={() => setProgModal(null)}
                className="cursor-pointer rounded-full border border-[#0A2416]/15 px-4 py-2 text-xs font-medium"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="cursor-pointer rounded-full bg-[#0A2416] px-5 py-2 text-xs font-medium text-[#FAF9F5] transition hover:bg-[#0D4F2E] disabled:opacity-50"
              >
                {saving ? "Menyimpan..." : "Simpan Program"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ROUTINE MODAL */}
      {routineModal && (
        <div
          onClick={() => setRoutineModal(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#071C11]/65 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={saveRoutine}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-[#0A2416]/12 bg-[#FAF9F5] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#0A2416]/10 pb-3">
              <h3 className="text-lg font-semibold tracking-[-0.02em]">
                {routineModal.id ? "Edit Agenda Rutin" : "Tambah Agenda Rutin"}
              </h3>
              <button
                type="button"
                onClick={() => setRoutineModal(null)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#0A2416]/60 hover:bg-[#0A2416]/8"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3.5">
              <div className="grid grid-cols-4 gap-3">
                <div>
                  <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
                    Kode
                  </label>
                  <input
                    type="text"
                    value={routineModal.number}
                    onChange={(e) =>
                      setRoutineModal({
                        ...routineModal,
                        number: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2 font-mono text-sm outline-none focus:border-[#0D4F2E]"
                  />
                </div>
                <div className="col-span-3">
                  <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
                    Judul Agenda
                  </label>
                  <input
                    type="text"
                    required
                    value={routineModal.title}
                    onChange={(e) =>
                      setRoutineModal({
                        ...routineModal,
                        title: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2 text-sm outline-none focus:border-[#0D4F2E]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
                  Sasaran
                </label>
                <input
                  type="text"
                  value={routineModal.target}
                  onChange={(e) =>
                    setRoutineModal({ ...routineModal, target: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2 text-sm outline-none focus:border-[#0D4F2E]"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
                  Deskripsi
                </label>
                <textarea
                  rows={3}
                  value={routineModal.description}
                  onChange={(e) =>
                    setRoutineModal({
                      ...routineModal,
                      description: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2 text-sm outline-none focus:border-[#0D4F2E]"
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-[#0A2416]/10 pt-4">
              <button
                type="button"
                onClick={() => setRoutineModal(null)}
                className="cursor-pointer rounded-full border border-[#0A2416]/15 px-4 py-2 text-xs font-medium"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="cursor-pointer rounded-full bg-[#0A2416] px-5 py-2 text-xs font-medium text-[#FAF9F5] transition hover:bg-[#0D4F2E] disabled:opacity-50"
              >
                {saving ? "Menyimpan..." : "Simpan Agenda"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
