"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import { DIVISIONS, type DivisionId } from "@/data/divisions";
import type { TeamMember } from "@/data/team";
import { ImageUploaderField } from "./ImageUploaderField";

interface TeamManagerProps {
  members: TeamMember[];
  onChange: (next: TeamMember[]) => void;
  onNotify: (msg: string, type?: "ok" | "err") => void;
}

type MemberDraft = {
  id?: string;
  name: string;
  shortName: string;
  initials: string;
  nim: string;
  programStudi: string;
  divisionId: DivisionId;
  role: string;
  isLead: boolean;
  quote: string;
  candidCaption: string;
  focusTag: string;
  instagram: string;
  photoFormal: string | null;
  photoCandid: string | null;
};

export function TeamManager({ members, onChange, onNotify }: TeamManagerProps) {
  const [filterDiv, setFilterDiv] = useState<"all" | DivisionId>("all");
  const [modal, setModal] = useState<MemberDraft | null>(null);
  const [saving, setSaving] = useState(false);

  const visibleMembers =
    filterDiv === "all"
      ? members
      : members.filter((m) => m.divisionId === filterDiv);

  const openNew = () => {
    setModal({
      name: "",
      shortName: "",
      initials: "",
      nim: "",
      programStudi: "Teknik Informatika",
      divisionId: filterDiv === "all" ? "pdd" : filterDiv,
      role: "Anggota",
      isLead: false,
      quote: "",
      candidCaption: "",
      focusTag: "",
      instagram: "@kkm.jayaabinaya",
      photoFormal: null,
      photoCandid: null,
    });
  };

  const openEdit = (m: TeamMember) => {
    setModal({
      id: m.id,
      name: m.name,
      shortName: m.shortName,
      initials: m.initials,
      nim: m.nim,
      programStudi: m.programStudi,
      divisionId: m.divisionId,
      role: m.role,
      isLead: Boolean(m.isLead),
      quote: m.quote,
      candidCaption: m.candidCaption,
      focusTag: m.focusTag,
      instagram: m.instagram ?? "@kkm.jayaabinaya",
      photoFormal: m.photoFormal,
      photoCandid: m.photoCandid,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modal) return;
    setSaving(true);

    try {
      const isEdit = Boolean(modal.id);
      const res = await fetch(
        isEdit ? `/api/admin/team/${modal.id}` : "/api/admin/team",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(modal),
        }
      );

      const data = (await res.json()) as {
        items?: TeamMember[];
        error?: string;
      };
      if (!res.ok || !data.items) {
        onNotify(data.error || "Gagal menyimpan data anggota.", "err");
        return;
      }

      onChange(data.items);
      setModal(null);
      onNotify(
        isEdit
          ? `Profil ${modal.shortName || modal.name} diperbarui & langsung live di 3D Lanyard.`
          : "Anggota baru ditambahkan."
      );
    } catch {
      onNotify("Gagal terhubung ke server.", "err");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (m: TeamMember) => {
    if (
      !window.confirm(
        `Hapus anggota "${m.name}" dari daftar tim? Foto formal & candid miliknya juga akan dihapus.`
      )
    ) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/team/${m.id}`, { method: "DELETE" });
      const data = (await res.json()) as {
        items?: TeamMember[];
        error?: string;
      };
      if (!res.ok || !data.items) {
        onNotify(data.error || "Gagal menghapus anggota.", "err");
        return;
      }
      onChange(data.items);
      onNotify(`${m.name} dihapus dari daftar tim.`);
    } catch {
      onNotify("Gagal menghapus anggota.", "err");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#0A2416]/10 pb-4">
        <div className="flex items-center gap-5 overflow-x-auto text-xs pb-1">
          <button
            type="button"
            onClick={() => setFilterDiv("all")}
            className={`shrink-0 cursor-pointer pb-1.5 border-b-2 transition ${
              filterDiv === "all"
                ? "border-[#0A2416] font-semibold text-[#0A2416]"
                : "border-transparent text-[#0A2416]/45 hover:text-[#0A2416]"
            }`}
          >
            Semua ({members.length})
          </button>
          {DIVISIONS.map((d) => {
            const count = members.filter((m) => m.divisionId === d.id).length;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setFilterDiv(d.id)}
                className={`shrink-0 cursor-pointer pb-1.5 border-b-2 transition ${
                  filterDiv === d.id
                    ? "border-[#0D4F2E] font-semibold text-[#0A2416]"
                    : "border-transparent text-[#0A2416]/45 hover:text-[#0A2416]"
                }`}
              >
                {d.name} ({count})
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#0A2416] px-4 py-2 text-xs font-medium text-[#FAF9F5] transition hover:bg-[#0D4F2E]"
        >
          <Plus className="h-3.5 w-3.5 text-[#DF960A]" />
          Tambah Anggota
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleMembers.map((member) => {
          const div = DIVISIONS.find((d) => d.id === member.divisionId);
          return (
            <div
              key={member.id}
              className="flex gap-3.5 rounded-2xl border border-[#0A2416]/10 bg-white p-3.5 transition hover:border-[#0A2416]/30"
            >
              <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-[#F3F1EA]">
                {member.photoFormal ? (
                  <Image
                    src={member.photoFormal}
                    alt={member.name}
                    fill
                    unoptimized={member.photoFormal.startsWith("/api/uploads/")}
                    sizes="96px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <span
                      className="text-2xl font-light"
                      style={{ color: div?.accentHex || "#0D4F2E" }}
                    >
                      {member.initials}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-mono text-[10px] font-medium"
                      style={{ color: div?.accentHex || "#0D4F2E" }}
                    >
                      {div?.code || member.divisionId.toUpperCase()}
                    </span>
                    <span className="font-mono text-[10px] text-[#0A2416]/40">
                      {member.nim}
                    </span>
                  </div>
                  <h4 className="mt-0.5 truncate text-sm font-semibold text-[#0A2416]">
                    {member.name}
                  </h4>
                  <p className="truncate text-xs text-[#0A2416]/55">
                    {member.role}
                  </p>

                  <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-[10px]">
                    <span
                      className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 ${
                        member.photoFormal
                          ? "bg-[#0D4F2E]/10 text-[#0D4F2E]"
                          : "bg-[#0A2416]/6 text-[#0A2416]/45"
                      }`}
                    >
                      {member.photoFormal && <Check className="h-2.5 w-2.5" />}
                      Formal
                    </span>
                    <span
                      className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 ${
                        member.photoCandid
                          ? "bg-[#DF960A]/15 text-[#9A6400]"
                          : "bg-[#0A2416]/6 text-[#0A2416]/45"
                      }`}
                    >
                      {member.photoCandid && <Check className="h-2.5 w-2.5" />}
                      Candid
                    </span>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(member)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#0A2416]/15 px-3 py-1 text-[11px] font-medium text-[#0A2416] transition hover:border-[#0A2416]"
                  >
                    <Pencil className="h-3 w-3" />
                    Edit / Foto
                  </button>
                  <button
                    type="button"
                    aria-label={`Hapus ${member.name}`}
                    onClick={() => void handleDelete(member)}
                    className="inline-flex cursor-pointer items-center justify-center rounded-full border border-red-900/15 p-1.5 text-red-700 transition hover:bg-red-50"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* MEMBER MODAL */}
      {modal && (
        <div
          onClick={() => setModal(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#071C11]/65 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#0A2416]/12 bg-[#FAF9F5] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#0A2416]/10 pb-3">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#0D4F2E]">
                  Dossier Anggota &amp; Tekstur Lanyard 3D
                </span>
                <h3 className="text-lg font-semibold tracking-[-0.02em]">
                  {modal.id ? modal.name : "Tambah Anggota Baru"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#0A2416]/60 hover:bg-[#0A2416]/8"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <ImageUploaderField
                label="Foto Formal (Depan Lanyard & Grid)"
                bucket="team"
                aspectClass="aspect-[4/4.6]"
                placeholderText="Upload Foto Formal"
                value={modal.photoFormal}
                onChange={(url) => setModal({ ...modal, photoFormal: url })}
                onError={(msg) => onNotify(msg, "err")}
              />
              <ImageUploaderField
                label="Foto Candid (Belakang Lanyard & Modal)"
                bucket="team"
                aspectClass="aspect-[4/4.6]"
                placeholderText="Upload Foto Candid"
                value={modal.photoCandid}
                onChange={(url) => setModal({ ...modal, photoCandid: url })}
                onError={(msg) => onNotify(msg, "err")}
              />
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={modal.name}
                  onChange={(e) => setModal({ ...modal, name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2 text-sm outline-none focus:border-[#0D4F2E]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
                    Panggilan
                  </label>
                  <input
                    type="text"
                    value={modal.shortName}
                    onChange={(e) =>
                      setModal({ ...modal, shortName: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2 text-sm outline-none focus:border-[#0D4F2E]"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
                    Inisial
                  </label>
                  <input
                    type="text"
                    maxLength={3}
                    value={modal.initials}
                    onChange={(e) =>
                      setModal({
                        ...modal,
                        initials: e.target.value.toUpperCase(),
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2 font-mono text-sm uppercase outline-none focus:border-[#0D4F2E]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
                  Divisi
                </label>
                <select
                  value={modal.divisionId}
                  onChange={(e) =>
                    setModal({
                      ...modal,
                      divisionId: e.target.value as DivisionId,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2 text-sm outline-none focus:border-[#0D4F2E]"
                >
                  {DIVISIONS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.code} — {d.fullName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
                  Jabatan / Peran
                </label>
                <input
                  type="text"
                  value={modal.role}
                  onChange={(e) => setModal({ ...modal, role: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2 text-sm outline-none focus:border-[#0D4F2E]"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
                  NIM
                </label>
                <input
                  type="text"
                  value={modal.nim}
                  onChange={(e) => setModal({ ...modal, nim: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2 font-mono text-sm outline-none focus:border-[#0D4F2E]"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
                  Program Studi
                </label>
                <input
                  type="text"
                  value={modal.programStudi}
                  onChange={(e) =>
                    setModal({ ...modal, programStudi: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2 text-sm outline-none focus:border-[#0D4F2E]"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
                  Fokus Peran
                </label>
                <input
                  type="text"
                  value={modal.focusTag}
                  onChange={(e) =>
                    setModal({ ...modal, focusTag: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2 text-sm outline-none focus:border-[#0D4F2E]"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
                  Instagram Handle
                </label>
                <input
                  type="text"
                  value={modal.instagram}
                  onChange={(e) =>
                    setModal({ ...modal, instagram: e.target.value })
                  }
                  placeholder="@username"
                  className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2 font-mono text-sm outline-none focus:border-[#0D4F2E]"
                />
              </div>
            </div>

            <div className="mt-3.5 space-y-3">
              <div>
                <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
                  Kutipan Pengabdian
                </label>
                <textarea
                  rows={2}
                  value={modal.quote}
                  onChange={(e) =>
                    setModal({ ...modal, quote: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2 text-sm outline-none focus:border-[#0D4F2E]"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
                  Caption Candid (Belakang Kartu)
                </label>
                <input
                  type="text"
                  value={modal.candidCaption}
                  onChange={(e) =>
                    setModal({ ...modal, candidCaption: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2 text-sm outline-none focus:border-[#0D4F2E]"
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-[#0A2416]/10 pt-4">
              <button
                type="button"
                onClick={() => setModal(null)}
                className="cursor-pointer rounded-full border border-[#0A2416]/15 px-4 py-2 text-xs font-medium text-[#0A2416]"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="cursor-pointer rounded-full bg-[#0A2416] px-5 py-2 text-xs font-medium text-[#FAF9F5] transition hover:bg-[#0D4F2E] disabled:opacity-50"
              >
                {saving ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
