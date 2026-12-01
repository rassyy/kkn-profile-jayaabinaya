"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowUpRight, Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";

export function AdminLoginClient() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Login gagal. Periksa kredensial Anda.");
        setLoading(false);
        return;
      }

      if (window.location.pathname.endsWith("/login")) {
        const target = window.location.pathname.startsWith("/admin")
          ? "/admin"
          : "/";
        router.replace(target);
      }
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F5] text-[#0A2416] flex flex-col justify-between px-4 py-8 sm:px-6">
      {/* Top Meta Line */}
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between border-b border-[#0A2416]/10 pb-4 text-xs">
        <div className="flex items-center gap-2.5">
          <span className="h-1.5 w-1.5 rounded-full bg-[#DF960A]" />
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#0A2416]/65">
            Admin Control Room · Jaya Abinaya
          </span>
        </div>
        <a
          href="https://kkmjayaabinaya.my.id"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 font-mono text-[11px] text-[#0D4F2E] hover:underline underline-offset-4"
        >
          kkmjayaabinaya.my.id
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </header>

      {/* Center Login Card */}
      <main className="mx-auto my-auto w-full max-w-md py-12">
        <div className="rounded-3xl border border-[#0A2416]/12 bg-white p-7 sm:p-9 shadow-[0_24px_60px_rgba(10,36,22,0.06)]">
          <div className="flex items-center gap-3.5">
            <div className="relative h-12 w-12 shrink-0 rounded-2xl border border-[#0A2416]/10 bg-[#F3F1EA] p-2">
              <Image
                src="/images/logo/emblem-full.png"
                alt="Logo KKM Jaya Abinaya"
                fill
                sizes="48px"
                className="object-contain p-1.5"
              />
            </div>
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#0D4F2E]">
                KKM Mandiri Integrasi · 2026
              </span>
              <h1 className="text-xl font-semibold tracking-[-0.03em] text-[#0A2416]">
                Masuk Panel Admin
              </h1>
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-[#0A2416]/60">
            Kelola dokumentasi lapangan, foto anggota, status program kerja, dan
            pengaturan portal resmi Desa Gadungan.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-username"
                className="block font-mono text-[11px] uppercase tracking-[0.1em] text-[#0A2416]/60"
              >
                Username
              </label>
              <input
                id="admin-username"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="misal: rasya"
                className="mt-1.5 w-full rounded-xl border border-[#0A2416]/15 bg-[#FAF9F5] px-4 py-3 text-sm text-[#0A2416] placeholder:text-[#0A2416]/35 outline-none transition focus:border-[#0D4F2E] focus:bg-white"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block font-mono text-[11px] uppercase tracking-[0.1em] text-[#0A2416]/60"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[#0A2416]/15 bg-[#FAF9F5] px-4 py-3 pr-11 text-sm text-[#0A2416] placeholder:text-[#0A2416]/35 outline-none transition focus:border-[#0D4F2E] focus:bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={
                    showPassword ? "Sembunyikan password" : "Lihat password"
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#0A2416]/45 hover:text-[#0A2416]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-red-900/15 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0A2416] px-6 py-3.5 text-sm font-medium text-[#FAF9F5] transition hover:bg-[#0D4F2E] disabled:opacity-55"
            >
              <Lock className="h-4 w-4 text-[#DF960A]" />
              {loading ? "Memverifikasi..." : "Masuk ke Control Room"}
            </button>
          </form>

          <div className="mt-6 flex items-center gap-2 border-t border-[#0A2416]/10 pt-4 text-[11px] text-[#0A2416]/50">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#0D4F2E]" />
            <span>
              Akses terbatas khusus tim PDD &amp; BPH KKM Jaya Abinaya.
            </span>
          </div>
        </div>
      </main>

      <footer className="mx-auto flex w-full max-w-5xl items-center justify-between border-t border-[#0A2416]/10 pt-4 font-mono text-[11px] text-[#0A2416]/45">
        <span>Desa Gadungan, Wates, Kediri</span>
        <span>UIN Malang · 2026</span>
      </footer>
    </div>
  );
}
