"use client";

import { useState } from "react";
import { Globe, KeyRound, Save, Shield, Trash2, UserPlus } from "lucide-react";
import type { AdminRole, AdminUserPublic, SiteSettingsData } from "@/lib/types";

interface SiteSettingsManagerProps {
  me: AdminUserPublic;
  site: SiteSettingsData;
  users: AdminUserPublic[];
  onSiteChange: (next: SiteSettingsData) => void;
  onUsersChange: (next: AdminUserPublic[]) => void;
  onMeChange: (next: AdminUserPublic) => void;
  onNotify: (msg: string, type?: "ok" | "err") => void;
}

export function SiteSettingsManager({
  me,
  site,
  users,
  onSiteChange,
  onUsersChange,
  onMeChange,
  onNotify,
}: SiteSettingsManagerProps) {
  const [form, setForm] = useState<SiteSettingsData>(site);
  const [savingSite, setSavingSite] = useState(false);

  // Own profile / password
  const [displayName, setDisplayName] = useState(me.displayName);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  // Superadmin create user
  const [newUser, setNewUser] = useState<{
    username: string;
    displayName: string;
    password: string;
    role: AdminRole;
  }>({
    username: "",
    displayName: "",
    password: "",
    role: "editor",
  });
  const [creatingUser, setCreatingUser] = useState(false);

  const handleSaveSite = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSite(true);
    try {
      const res = await fetch("/api/admin/site", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as {
        site?: SiteSettingsData;
        error?: string;
      };
      if (!res.ok || !data.site) {
        onNotify(data.error || "Gagal menyimpan pengaturan situs.", "err");
        return;
      }
      onSiteChange(data.site);
      setForm(data.site);
      onNotify("Pengaturan situs diperbarui & langsung live.");
    } catch {
      onNotify("Gagal terhubung ke server.", "err");
    } finally {
      setSavingSite(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/admin/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName,
          currentPassword: currentPassword || undefined,
          newPassword: newPassword || undefined,
        }),
      });
      const data = (await res.json()) as {
        user?: AdminUserPublic;
        error?: string;
      };
      if (!res.ok || !data.user) {
        onNotify(data.error || "Gagal memperbarui akun.", "err");
        return;
      }
      onMeChange(data.user);
      setCurrentPassword("");
      setNewPassword("");
      onNotify("Profil & keamanan akun Anda berhasil diperbarui.");
    } catch {
      onNotify("Gagal terhubung ke server.", "err");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingUser(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUser),
      });
      const data = (await res.json()) as {
        users?: AdminUserPublic[];
        error?: string;
      };
      if (!res.ok || !data.users) {
        onNotify(data.error || "Gagal menambah akun.", "err");
        return;
      }
      onUsersChange(data.users);
      setNewUser({
        username: "",
        displayName: "",
        password: "",
        role: "editor",
      });
      onNotify("Akun tim baru berhasil dibuat.");
    } catch {
      onNotify("Gagal terhubung ke server.", "err");
    } finally {
      setCreatingUser(false);
    }
  };

  const handleDeleteUser = async (u: AdminUserPublic) => {
    if (!window.confirm(`Hapus akses admin untuk "${u.displayName}" (@${u.username})?`)) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/users/${u.id}`, { method: "DELETE" });
      const data = (await res.json()) as {
        users?: AdminUserPublic[];
        error?: string;
      };
      if (!res.ok || !data.users) {
        onNotify(data.error || "Gagal menghapus akun.", "err");
        return;
      }
      onUsersChange(data.users);
      onNotify(`Akun @${u.username} dihapus.`);
    } catch {
      onNotify("Gagal menghapus akun.", "err");
    }
  };

  return (
    <div className="space-y-8">
      {/* SITE SETTINGS FORM */}
      <form
        onSubmit={handleSaveSite}
        className="rounded-3xl border border-[#0A2416]/10 bg-white p-6 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#0A2416]/10 pb-4">
          <div className="flex items-center gap-2.5">
            <Globe className="h-4 w-4 text-[#DF960A]" />
            <div>
              <h3 className="text-base font-semibold tracking-[-0.02em]">
                Pengaturan Situs &amp; Portal Desa Gadungan
              </h3>
              <p className="text-xs text-[#0A2416]/55">
                Perubahan langsung tercermin di Hero, Proker Digitalisasi,
                Lokasi, dan Footer.
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={savingSite}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#0A2416] px-5 py-2 text-xs font-medium text-[#FAF9F5] transition hover:bg-[#0D4F2E] disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5 text-[#DF960A]" />
            {savingSite ? "Menyimpan..." : "Simpan Pengaturan"}
          </button>
        </div>

        {/* Portal Desa Slot */}
        <div className="rounded-2xl border border-[#0A2416]/10 bg-[#FAF9F5] p-4 space-y-3">
          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0D4F2E]">
            Slot Website Resmi Desa Gadungan
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-mono text-[10px] uppercase text-[#0A2416]/60">
                Status Portal
              </label>
              <select
                value={form.villageWebsiteSlot.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    villageWebsiteSlot: {
                      ...form.villageWebsiteSlot,
                      status: e.target
                        .value as SiteSettingsData["villageWebsiteSlot"]["status"],
                    },
                  })
                }
                className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2 text-sm outline-none focus:border-[#0D4F2E]"
              >
                <option value="IN DEVELOPMENT">IN DEVELOPMENT</option>
                <option value="LIVE">LIVE</option>
                <option value="MAINTENANCE">MAINTENANCE</option>
              </select>
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase text-[#0A2416]/60">
                Label Domain
              </label>
              <input
                type="text"
                value={form.villageWebsiteSlot.plannedDomain}
                onChange={(e) =>
                  setForm({
                    ...form,
                    villageWebsiteSlot: {
                      ...form.villageWebsiteSlot,
                      plannedDomain: e.target.value,
                    },
                  })
                }
                className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2 font-mono text-sm outline-none focus:border-[#0D4F2E]"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase text-[#0A2416]/60">
                URL Live (Kosongkan jika belum rilis)
              </label>
              <input
                type="url"
                value={form.villageWebsiteSlot.url ?? ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    villageWebsiteSlot: {
                      ...form.villageWebsiteSlot,
                      url: e.target.value || null,
                    },
                  })
                }
                placeholder="https://desagadungan.id"
                className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2 font-mono text-sm outline-none focus:border-[#0D4F2E]"
              />
            </div>
          </div>
        </div>

        {/* Social & Contact */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
              Handle Sosmed
            </label>
            <input
              type="text"
              value={form.social.handle}
              onChange={(e) =>
                setForm({
                  ...form,
                  social: { ...form.social, handle: e.target.value },
                })
              }
              className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-[#FAF9F5] px-3 py-2 font-mono text-sm outline-none focus:border-[#0D4F2E] focus:bg-white"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
              Email Resmi
            </label>
            <input
              type="email"
              value={form.social.email}
              onChange={(e) =>
                setForm({
                  ...form,
                  social: { ...form.social, email: e.target.value },
                })
              }
              className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-[#FAF9F5] px-3 py-2 font-mono text-sm outline-none focus:border-[#0D4F2E] focus:bg-white"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
              URL Instagram
            </label>
            <input
              type="url"
              value={form.social.instagramUrl}
              onChange={(e) =>
                setForm({
                  ...form,
                  social: { ...form.social, instagramUrl: e.target.value },
                })
              }
              className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-[#FAF9F5] px-3 py-2 text-sm outline-none focus:border-[#0D4F2E] focus:bg-white"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
              URL TikTok
            </label>
            <input
              type="url"
              value={form.social.tiktokUrl}
              onChange={(e) =>
                setForm({
                  ...form,
                  social: { ...form.social, tiktokUrl: e.target.value },
                })
              }
              className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-[#FAF9F5] px-3 py-2 text-sm outline-none focus:border-[#0D4F2E] focus:bg-white"
            />
          </div>
        </div>

        {/* Period, DPL & Address */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-[#0A2416]/10 pt-5">
          <div>
            <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
              Periode KKM
            </label>
            <input
              type="text"
              value={form.periodLabel}
              onChange={(e) =>
                setForm({ ...form, periodLabel: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-[#FAF9F5] px-3 py-2 text-sm outline-none focus:border-[#0D4F2E] focus:bg-white"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
              Dosen Pembimbing Lapangan (DPL)
            </label>
            <input
              type="text"
              value={form.dpl.name}
              onChange={(e) =>
                setForm({
                  ...form,
                  dpl: { ...form.dpl, name: e.target.value },
                })
              }
              className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-[#FAF9F5] px-3 py-2 text-sm outline-none focus:border-[#0D4F2E] focus:bg-white"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
              Alamat Posko / Balai Desa
            </label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-[#FAF9F5] px-3 py-2 text-sm outline-none focus:border-[#0D4F2E] focus:bg-white"
            />
          </div>
        </div>
      </form>

      {/* ACCOUNT & TEAM ACCESS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Own Account Security */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-5 rounded-3xl border border-[#0A2416]/10 bg-white p-6 space-y-4"
        >
          <div className="flex items-center gap-2 border-b border-[#0A2416]/10 pb-3">
            <KeyRound className="h-4 w-4 text-[#DF960A]" />
            <div>
              <h3 className="text-sm font-semibold">Akun Saya (@{me.username})</h3>
              <p className="font-mono text-[10px] uppercase text-[#0D4F2E]">
                Role: {me.role}
              </p>
            </div>
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
              Nama Tampilan
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-[#FAF9F5] px-3 py-2 text-sm outline-none focus:border-[#0D4F2E] focus:bg-white"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
              Password Saat Ini (Jika ingin ganti password)
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-[#FAF9F5] px-3 py-2 text-sm outline-none focus:border-[#0D4F2E] focus:bg-white"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase text-[#0A2416]/60">
              Password Baru (Min. 6 karakter)
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Kosongkan jika tidak diganti"
              className="mt-1 w-full rounded-xl border border-[#0A2416]/15 bg-[#FAF9F5] px-3 py-2 text-sm outline-none focus:border-[#0D4F2E] focus:bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="w-full cursor-pointer rounded-full bg-[#0A2416] px-4 py-2.5 text-xs font-medium text-[#FAF9F5] transition hover:bg-[#0D4F2E] disabled:opacity-50"
          >
            {savingProfile ? "Memperbarui..." : "Simpan Profil Akun"}
          </button>
        </form>

        {/* Superadmin Multi-User Management */}
        <div className="lg:col-span-7 rounded-3xl border border-[#0A2416]/10 bg-white p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-[#0A2416]/10 pb-3">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-[#0D4F2E]" />
              <div>
                <h3 className="text-sm font-semibold">
                  Kelola Akun Admin &amp; Editor PDD
                </h3>
                <p className="text-xs text-[#0A2416]/55">
                  Tambahkan akun untuk Vanya, Arum, atau BPH agar bisa upload
                  langsung dari HP.
                </p>
              </div>
            </div>
          </div>

          {me.role !== "superadmin" ? (
            <p className="rounded-2xl bg-[#F3F1EA] p-4 text-xs text-[#0A2416]/65">
              Anda masuk sebagai <strong>Editor</strong>. Hanya Superadmin yang
              dapat menambah atau menghapus akun tim.
            </p>
          ) : (
            <>
              <div className="divide-y divide-[#0A2416]/8 rounded-2xl border border-[#0A2416]/10 bg-[#FAF9F5]">
                {users.map((u) => (
                  <div
                    key={u.id}
                    className="flex items-center justify-between gap-3 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#0A2416]">
                        {u.displayName}
                        {u.id === me.id && (
                          <span className="ml-2 font-mono text-[10px] text-[#0D4F2E]">
                            (Anda)
                          </span>
                        )}
                      </p>
                      <p className="font-mono text-[11px] text-[#0A2416]/50">
                        @{u.username} ·{" "}
                        <span className="uppercase">{u.role}</span>
                      </p>
                    </div>
                    {u.id !== me.id && (
                      <button
                        type="button"
                        onClick={() => void handleDeleteUser(u)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-red-900/15 bg-white px-2.5 py-1 text-[11px] font-medium text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3 w-3" />
                        Hapus
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleCreateUser}
                className="rounded-2xl border border-[#0A2416]/10 bg-[#F3F1EA]/70 p-4 space-y-3"
              >
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[#0D4F2E]">
                  <UserPlus className="h-3.5 w-3.5" />
                  Tambah Akun Baru
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Username (misal: vanya)"
                    value={newUser.username}
                    onChange={(e) =>
                      setNewUser({
                        ...newUser,
                        username: e.target.value.toLowerCase(),
                      })
                    }
                    className="rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2 font-mono text-xs outline-none focus:border-[#0D4F2E]"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Nama Tampilan (misal: Vanya PDD)"
                    value={newUser.displayName}
                    onChange={(e) =>
                      setNewUser({ ...newUser, displayName: e.target.value })
                    }
                    className="rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#0D4F2E]"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Password (min. 6 karakter)"
                    value={newUser.password}
                    onChange={(e) =>
                      setNewUser({ ...newUser, password: e.target.value })
                    }
                    className="rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#0D4F2E]"
                  />
                  <select
                    value={newUser.role}
                    onChange={(e) =>
                      setNewUser({
                        ...newUser,
                        role: e.target.value as AdminRole,
                      })
                    }
                    className="rounded-xl border border-[#0A2416]/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#0D4F2E]"
                  >
                    <option value="editor">Editor (PDD / BPH)</option>
                    <option value="superadmin">Superadmin</option>
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={creatingUser}
                  className="cursor-pointer rounded-full bg-[#0A2416] px-4 py-2 text-xs font-medium text-[#FAF9F5] transition hover:bg-[#0D4F2E] disabled:opacity-50"
                >
                  {creatingUser ? "Menambahkan..." : "Buat Akun Tim"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
