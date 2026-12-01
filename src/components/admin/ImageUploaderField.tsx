"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Camera, Loader2, Trash2, UploadCloud } from "lucide-react";

interface ImageUploaderFieldProps {
  label: string;
  bucket: "gallery" | "polaroid" | "team";
  value: string | null;
  aspectClass?: string;
  placeholderText?: string;
  onChange: (nextUrl: string | null) => void;
  onError?: (message: string) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ImageUploaderField({
  label,
  bucket,
  value,
  aspectClass = "aspect-[4/3]",
  placeholderText = "Pilih atau tarik foto ke sini",
  onChange,
  onError,
}: ImageUploaderFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [metaInfo, setMetaInfo] = useState<string | null>(null);

  const handleFile = async (file: File) => {
    setUploading(true);
    setMetaInfo(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("bucket", bucket);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const data = (await res.json()) as {
        url?: string;
        width?: number;
        height?: number;
        sizeBytes?: number;
        originalBytes?: number;
        error?: string;
      };

      if (!res.ok || !data.url) {
        onError?.(data.error || "Gagal mengunggah foto.");
        return;
      }

      onChange(data.url);
      if (data.sizeBytes && data.originalBytes) {
        setMetaInfo(
          `${formatBytes(data.originalBytes)} → ${formatBytes(data.sizeBytes)} WebP (${data.width}×${data.height})`
        );
      }
    } catch {
      onError?.("Gagal terhubung saat mengunggah foto.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#0A2416]/60">
          {label}
        </span>
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange(null);
              setMetaInfo(null);
            }}
            className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-red-700 hover:underline"
          >
            <Trash2 className="h-3 w-3" />
            Hapus Foto
          </button>
        )}
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const f = e.dataTransfer.files?.[0];
          if (f) void handleFile(f);
        }}
        onClick={() => !uploading && inputRef.current?.click()}
        className={`group relative mt-1.5 ${aspectClass} w-full cursor-pointer overflow-hidden rounded-2xl border transition ${
          dragOver
            ? "border-[#DF960A] bg-[#DF960A]/10"
            : "border-[#0A2416]/15 bg-[#F3F1EA] hover:border-[#0D4F2E]"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void handleFile(f);
          }}
        />

        {value ? (
          <>
            <Image
              src={value}
              alt={label}
              fill
              unoptimized={value.startsWith("/api/uploads/")}
              sizes="360px"
              className="object-cover"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-[#071C11]/0 opacity-0 transition group-hover:bg-[#071C11]/55 group-hover:opacity-100">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF9F5] px-3.5 py-1.5 text-xs font-medium text-[#0A2416] shadow">
                <UploadCloud className="h-3.5 w-3.5 text-[#0D4F2E]" />
                Ganti Foto
              </span>
            </div>
          </>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center">
            <Camera className="h-6 w-6 text-[#0D4F2E]/55 transition group-hover:scale-110 group-hover:text-[#DF960A]" />
            <p className="mt-2 text-xs font-medium text-[#0A2416]/75">
              {placeholderText}
            </p>
            <p className="mt-0.5 font-mono text-[10px] text-[#0A2416]/45">
              Auto-compress WebP · Maks 15 MB
            </p>
          </div>
        )}

        {uploading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#FAF9F5]/90 backdrop-blur-xs">
            <Loader2 className="h-5 w-5 animate-spin text-[#0D4F2E]" />
            <span className="mt-2 font-mono text-[11px] text-[#0A2416]">
              Mengoptimalkan WebP...
            </span>
          </div>
        )}
      </div>

      {metaInfo && (
        <p className="mt-1.5 font-mono text-[10px] text-[#0D4F2E]">{metaInfo}</p>
      )}
    </div>
  );
}
