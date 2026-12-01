"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Camera,
  Check,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import type {
  BentoArchiveItem,
  GalleryCategory,
  PolaroidFrame,
} from "@/data/gallery";
import { ImageUploaderField } from "./ImageUploaderField";

interface GalleryManagerProps {
  bentoArchive: BentoArchiveItem[];
  polaroids: PolaroidFrame[];
  onBentoChange: (next: BentoArchiveItem[]) => void;
  onPolaroidChange: (next: PolaroidFrame[]) => void;
  onNotify: (msg: string, type?: "ok" | "err") => void;
}

const ARCHIVE_CATEGORIES: Exclude<GalleryCategory, "Semua">[] = [
  "Pra-KKM",
  "Proker",
  "Warga",
  "Kebersamaan",
];

type BentoDraft = {
  id?: string;
  code: string;
  title: string;
  category: Exclude<GalleryCategory, "Semua">;
  dateLabel: string;
  description: string;
  tone: BentoArchiveItem["tone"];
  imageUrl: string | null;
};

type PolaroidDraft = {
  id?: string;
  frameCode: string;
  title: string;
  caption: string;
  dateStamp: string;
  location: string;
  tiltDeg: number;
  tone: PolaroidFrame["tone"];
  imageUrl: string | null;
};

export function GalleryManager({
  bentoArchive,
  polaroids,
  onBentoChange,
  onPolaroidChange,
  onNotify,
}: GalleryManagerProps) {
  const [subTab, setSubTab] = useState<"archive" | "polaroid">("archive");
  const [filterCat, setFilterCat] = useState<GalleryCategory>("Semua");
  const [bentoModal, setBentoModal] = useState<BentoDraft | null>(null);
  const [polaroidModal, setPolaroidModal] = useState<PolaroidDraft | null>(
    null
  );
  const [saving, setSaving] = useState(false);

  const filteredArchive =
    filterCat === "Semua"
      ? bentoArchive
      : bentoArchive.filter((item) => item.category === filterCat);

  const openNewBento = () => {
    setBentoModal({
      code: `ARC-${String(bentoArchive.length + 1).padStart(2, "0")}`,
      title: "",
      category: "Proker",
      dateLabel: "Jan 2027",
      description: "",
      tone: "forest",
      imageUrl: null,
    });
  };

  const saveBento = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bentoModal) return;
    setSaving(true);

    try {
      const isEdit = Boolean(bentoModal.id);
      const res = await fetch(
        isEdit ? `/api/admin/gallery/${bentoModal.id}` : "/api/admin/gallery",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(bentoModal),
        }
      );
      const data = (await res.json()) as {
        items?: BentoArchiveItem[];
        error?: string;
      };
      if (!res.ok || !data.items) {
        onNotify(data.error || "Gagal menyimpan arsip.", "err");
        return;
      }
      onBentoChange(data.items);
      setBentoModal(null);
      onNotify(
        isEdit
          ? "Arsip kegiatan diperbarui & langsung live."
          : "Arsip kegiatan baru ditambahkan & langsung live."
      );
    } catch {
      onNotify("Gagal terhubung ke server.", "err");
    } finally {
      setSaving(false);
    }
  };

  const deleteBento = async (item: BentoArchiveItem) => {
    if (
      !window.confirm(
        `Hapus arsip "${item.title}"? File fotonya juga akan dihapus dari server.`
      )
    ) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/gallery/${item.id}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as {
        items?: BentoArchiveItem[];
        error?: string;
      };
      if (!res.ok || !data.items) {
        onNotify(data.error || "Gagal menghapus arsip.", "err");
        return;
      }
      onBentoChange(data.items);
      onNotify(`Arsip "${item.title}" dihapus.`);
    } catch {
      onNotify("Gagal menghapus arsip.", "err");
    }
  };

  const openNewPolaroid = () => {
    setPolaroidModal({
      frameCode: `ROLL 0${Math.floor(polaroids.length / 4) + 1} // ${String(polaroids.length + 1).padStart(2, "0")}A`,
      title: "",
      caption: "",
      dateStamp: "JAN 2027",
      location: "Desa Gadungan",
      tiltDeg: polaroids.length % 2 === 0 ? -3 : 3,
      tone: "forest",
      imageUrl: null,
    });
  };

  const savePolaroid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!polaroidModal) return;
    setSaving(true);

    try {
      const isEdit = Boolean(polaroidModal.id);
      const res = await fetch(
        isEdit
          ? `/api/admin/polaroids/${polaroidModal.id}`
          : "/api/admin/polaroids",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(polaroidModal),
        }
      );
      const data = (await res.json()) as {
        items?: PolaroidFrame[];
        error?: string;
      };
      if (!res.ok || !data.items) {
        onNotify(data.error || "Gagal menyimpan polaroid.", "err");
        return;
      }
      onPolaroidChange(data.items);
      setPolaroidModal(null);
      onNotify(
        isEdit
          ? "Polaroid highlight diperbarui & langsung live."
          : "Polaroid highlight baru ditambahkan."
      );
    } catch {
      onNotify("Gagal terhubung ke server.", "err");
    } finally {
      setSaving(false);
    }
  };

  const deletePolaroid = async (item: PolaroidFrame) => {
    if (!window.confirm(`Hapus polaroid "${item.title}"?`)) return;
    try {
      const res = await fetch(`/api/admin/polaroids/${item.id}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as {
        items?: PolaroidFrame[];
        error?: string;
      };
      if (!res.ok || !data.items) {
        onNotify(data.error || "Gagal menghapus polaroid.", "err");
        return;
      }
      onPolaroidChange(data.items);
      onNotify(`Polaroid "${item.title}" dihapus.`);
    } catch {
      onNotify("Gagal menghapus polaroid.", "err");
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub-tab & Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#0A2416]/10 pb-4">
        <div className="inline-flex rounded-full border border-[#0A2416]/12 bg-[#F3F1EA] p-1 text-xs self-start">
          <button
            type="button"
            onClick={() => setSubTab("archive")}
            className={`cursor-pointer rounded-full px-4 py-1.5 font-medium transition ${
              subTab === "archive"
                ? "bg-[#0A2416] text-[#FAF9F5]"
                : "text-[#0A2416]/60 hover:text-[#0A2416]"
            }`}
          >
            Arsip Kegiatan ({bentoArchive.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab("polaroid")}
            className={`cursor-pointer rounded-full px-4 py-1.5 font-medium transition ${
              subTab === "polaroid"
                ? "bg-[#0A2416] text-[#FAF9F5]"
                : "text-[#0A2416]/60 hover:text-[#0A2416]"
            }`}
          >
            Polaroid Stack ({polaroids.length})
          </button>
        </div>

        <button
          type="button"
          onClick={subTab === "archive" ? openNewBento : openNewPolaroid}
          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#0A2416] px-4 py-2 text-xs font-medium text-[#FAF9F5] transition hover:bg-[#0D4F2E]"
        >
          <Plus className="h-3.5 w-3.5 text-[#DF960A]" />
          {subTab === "archive" ? "Upload Arsip Baru" : "Tambah Polaroid"}
        </button>
      </div>

      {/* ARSIP KEGIATAN TAB */}
      {subTab === "archive" && (
        <div className="space-y-5">
          <div className="flex items-center gap-4 overflow-x-auto text-xs pb-1">
            {(["Semua", ...ARCHIVE_CATEGORIES] as GalleryCategory[]).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCat(cat)}
                  className={`shrink-0 cursor-pointer pb-1.5 transition border-b-2 ${
                    filterCat === cat
                      ? "border-[#0A2416] font-semibold text-[#0A2416]"
                      : "border-transparent text-[#0A2416]/45 hover:text-[#0A2416]"
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredArchive.map((item) => (
              <div
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#0A2416]/10 bg-white transition hover:border-[#0A2416]/30"
              >
                <div className="relative aspect-[4/3] w-full bg-[#F3F1EA]">
                  {item.imageUrl ? (
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      fill
                      unoptimized={item.imageUrl.startsWith("/api/uploads/")}
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center text-[#0A2416]/40">
                      <Camera className="h-6 w-6 text-[#0D4F2E]/40" />
                      <span className="mt-1.5 font-mono text-[10px]">
                        Belum ada foto
                      </span>
                    </div>
                  )}

                  <span className="absolute left-3 top-3 rounded-full bg-[#FAF9F5]/92 px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#0D4F2E] backdrop-blur-xs">
                    {item.category}
                  </span>
                  <span className="absolute right-3 top-3 rounded-full bg-[#0A2416]/80 px-2 py-0.5 font-mono text-[10px] text-[#FAF9F5]">
                    {item.code}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-[#0A2416]/45">
                      <span>{item.dateLabel}</span>
                      {item.imageUrl && (
                        <span className="inline-flex items-center gap-0.5 text-[#0D4F2E]">
                          <Check className="h-3 w-3" /> Foto Terisi
                        </span>
                      )}
                    </div>
                    <h4 className="mt-1 text-sm font-semibold tracking-[-0.015em] text-[#0A2416]">
                      {item.title}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-[#0A2416]/60 line-clamp-2">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-end gap-2 border-t border-[#0A2416]/8 pt-3">
                    <button
                      type="button"
                      onClick={() =>
                        setBentoModal({
                          id: item.id,
                          code: item.code,
                          title: item.title,
                          category: item.category,
                          dateLabel: item.dateLabel,
                          description: item.description,
                          tone: item.tone,
                          imageUrl: item.imageUrl,
                        })
                      }
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#0A2416]/15 px-3 py-1.5 text-xs font-medium text-[#0A2416] transition hover:border-[#0A2416]"
                    >
                      <Pencil className="h-3 w-3" />
                      Edit / Upload
                    </button>
                    <button
                      type="button"
                      aria-label={`Hapus ${item.title}`}
                      onClick={() => void deleteBento(item)}
                      className="inline-flex cursor-pointer items-center justify-center rounded-full border border-red-900/15 p-1.5 text-red-700 transition hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* POLAROID STACK TAB */}
      {subTab === "polaroid" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {polaroids.map((frame) => (
            <div
              key={frame.id}
              className="flex flex-col rounded-2xl border border-[#0A2416]/12 bg-white p-3.5 shadow-[0_10px_28px_rgba(10,36,22,0.04)]"
            >
              <div className="relative aspect-[4/3.6] w-full overflow-hidden rounded-xl bg-[#F3F1EA]">
                {frame.imageUrl ? (
                  <Image
                    src={frame.imageUrl}
                    alt={frame.title}
                    fill
                    unoptimized={frame.imageUrl.startsWith("/api/uploads/")}
                    sizes="340px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col justify-between p-4">
                    <span className="font-mono text-[10px] text-[#0A2416]/45">
                      {frame.frameCode}
                    </span>
                    <div className="my-auto flex flex-col items-center text-center">
                      <Camera className="h-5 w-5 text-[#DF960A]" />
                      <span className="mt-1.5 font-mono text-[10px] text-[#0A2416]/45">
                        Slot Foto Polaroid
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#0A2416]/55">
                      <MapPin className="h-3 w-3 text-[#DF960A]" />
                      {frame.location}
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-3 flex-1">
                <div className="flex items-center justify-between font-mono text-[10px] text-[#0D4F2E]">
                  <span>{frame.dateStamp}</span>
                  <span className="text-[#0A2416]/45">{frame.location}</span>
                </div>
                <h4 className="mt-1 text-sm font-semibold text-[#0A2416]">
                  {frame.title}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-[#0A2416]/60 line-clamp-2">
                  {frame.caption}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-end gap-2 border-t border-[#0A2416]/8 pt-3">
                <button
                  type="button"
                  onClick={() =>
                    setPolaroidModal({
                      id: frame.id,
                      frameCode: frame.frameCode,
                      title: frame.title,
                      caption: frame.caption,
                      dateStamp: frame.dateStamp,
                      location: frame.location,
                      tiltDeg: frame.tiltDeg,
                      tone: frame.tone,
                      imageUrl: frame.imageUrl,
                    })
                  }
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#0A2416]/15 px-3 py-1.5 text-xs font-medium text-[#0A2416] transition hover:border-[#0A2416]"
                >
                  <Pencil className="h-3 w-3" />
                  Edit / Upload
                </button>
                <button
                  type="button"
                  aria-label={`Hapus ${frame.title}`}
                  onClick={() => void deletePolaroid(frame)}
                  className="inline-flex cursor-pointer items-center justify-center rounded-full border border-red-900/15 p-1.5 text-red-700 transition hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* BENTO ARCHIVE MODAL */}
      {bentoModal && (
        <div
          onClick={() => setBentoModal(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#071C11]/65 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={saveBento}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#0A2416]/12 bg-[#FAF9F5] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#0A2416]/10 pb-3">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#0D4F2E]">
                  Arsip Kegiatan
                </span>
                <h3 className="text-lg font-semibold tracking-[-0.02em]">
                  {bentoModal.id ? "Edit Arsip" : "Upload Arsip Baru"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setBentoModal(null)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#0A2416]/60 hover:bg-[#0A2416]/8"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <ImageUploaderField
                label="Foto Dokumentasi"
                bucket="gallery"
                value={bentoModal.imageUrl}
                onChange={(url) =>
                  setBentoModal({ ...bentoModal, imageUrl: url })
                }
                onError={(msg) => onNotify(msg, "err")}
              />

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
                    Kategori
                  </label>
                  <select
                    value={bentoModal.category}
                    onChange={(e) =>
                      setBentoModal({
                        ...bentoModal,
                        category: e.target.value as Exclude<
                          GalleryCategory,
                          "Semua"
                        >,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#0D4F2E]"
                  >
                    {ARCHIVE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
                    Tanggal / Periode
                  </label>
                  <input
                    type="text"
                    value={bentoModal.dateLabel}
                    onChange={(e) =>
                      setBentoModal({
                        ...bentoModal,
                        dateLabel: e.target.value,
                      })
                    }
                    placeholder="misal: 12 Jan 2027"
                    className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#0D4F2E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
                    Judul Kegiatan
                  </label>
                  <input
                    type="text"
                    required
                    value={bentoModal.title}
                    onChange={(e) =>
                      setBentoModal({ ...bentoModal, title: e.target.value })
                    }
                    placeholder="Workshop Website Perangkat Desa"
                    className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#0D4F2E]"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
                    Kode
                  </label>
                  <input
                    type="text"
                    value={bentoModal.code}
                    onChange={(e) =>
                      setBentoModal({ ...bentoModal, code: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2.5 font-mono text-sm outline-none focus:border-[#0D4F2E]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
                  Deskripsi Singkat
                </label>
                <textarea
                  rows={3}
                  value={bentoModal.description}
                  onChange={(e) =>
                    setBentoModal({
                      ...bentoModal,
                      description: e.target.value,
                    })
                  }
                  placeholder="Cerita singkat momen dokumentasi..."
                  className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#0D4F2E]"
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-[#0A2416]/10 pt-4">
              <button
                type="button"
                onClick={() => setBentoModal(null)}
                className="cursor-pointer rounded-full border border-[#0A2416]/15 px-4 py-2 text-xs font-medium text-[#0A2416]"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="cursor-pointer rounded-full bg-[#0A2416] px-5 py-2 text-xs font-medium text-[#FAF9F5] transition hover:bg-[#0D4F2E] disabled:opacity-50"
              >
                {saving ? "Menyimpan..." : "Simpan & Tayangkan"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* POLAROID MODAL */}
      {polaroidModal && (
        <div
          onClick={() => setPolaroidModal(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#071C11]/65 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={savePolaroid}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#0A2416]/12 bg-[#FAF9F5] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#0A2416]/10 pb-3">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#0D4F2E]">
                  Polaroid Highlight Deck
                </span>
                <h3 className="text-lg font-semibold tracking-[-0.02em]">
                  {polaroidModal.id ? "Edit Polaroid" : "Tambah Polaroid Baru"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPolaroidModal(null)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#0A2416]/60 hover:bg-[#0A2416]/8"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <ImageUploaderField
                label="Foto Polaroid"
                bucket="polaroid"
                aspectClass="aspect-[4/3.6]"
                value={polaroidModal.imageUrl}
                onChange={(url) =>
                  setPolaroidModal({ ...polaroidModal, imageUrl: url })
                }
                onError={(msg) => onNotify(msg, "err")}
              />

              <div>
                <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
                  Judul Momen
                </label>
                <input
                  type="text"
                  required
                  value={polaroidModal.title}
                  onChange={(e) =>
                    setPolaroidModal({
                      ...polaroidModal,
                      title: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#0D4F2E]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
                    Tanggal Stamp
                  </label>
                  <input
                    type="text"
                    value={polaroidModal.dateStamp}
                    onChange={(e) =>
                      setPolaroidModal({
                        ...polaroidModal,
                        dateStamp: e.target.value,
                      })
                    }
                    placeholder="28 DES 2026"
                    className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2.5 font-mono text-sm outline-none focus:border-[#0D4F2E]"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
                    Lokasi
                  </label>
                  <input
                    type="text"
                    value={polaroidModal.location}
                    onChange={(e) =>
                      setPolaroidModal({
                        ...polaroidModal,
                        location: e.target.value,
                      })
                    }
                    placeholder="Balai Desa Gadungan"
                    className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#0D4F2E]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
                  Caption Cerita
                </label>
                <textarea
                  rows={3}
                  value={polaroidModal.caption}
                  onChange={(e) =>
                    setPolaroidModal({
                      ...polaroidModal,
                      caption: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#0D4F2E]"
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-[#0A2416]/10 pt-4">
              <button
                type="button"
                onClick={() => setPolaroidModal(null)}
                className="cursor-pointer rounded-full border border-[#0A2416]/15 px-4 py-2 text-xs font-medium text-[#0A2416]"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="cursor-pointer rounded-full bg-[#0A2416] px-5 py-2 text-xs font-medium text-[#FAF9F5] transition hover:bg-[#0D4F2E] disabled:opacity-50"
              >
                {saving ? "Menyimpan..." : "Simpan & Tayangkan"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
