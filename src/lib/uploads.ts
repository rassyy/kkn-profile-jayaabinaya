import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import sharp, { type OutputInfo } from "sharp";

export type UploadBucket = "gallery" | "polaroid" | "team";

const ALLOWED_BUCKETS = new Set<UploadBucket>(["gallery", "polaroid", "team"]);
const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB raw input

export function getUploadRoot(): string {
  const dir = process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads");
  fs.mkdirSync(/*turbopackIgnore: true*/ dir, { recursive: true });
  return path.resolve(/*turbopackIgnore: true*/ dir);
}

export interface ProcessedUploadResult {
  url: string;
  width: number;
  height: number;
  sizeBytes: number;
  originalBytes: number;
}

export async function saveOptimizedImage(
  file: File,
  bucket: UploadBucket
): Promise<ProcessedUploadResult> {
  if (!ALLOWED_BUCKETS.has(bucket)) {
    throw new Error("Kategori upload tidak valid.");
  }

  if (file.size === 0) {
    throw new Error("File gambar kosong.");
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Ukuran file maksimal 15 MB.");
  }

  const inputBuffer = Buffer.from(await file.arrayBuffer());
  const maxDim = bucket === "team" ? 960 : 1600;

  let outputBuffer: Buffer;
  let meta: OutputInfo;

  try {
    const pipeline = sharp(inputBuffer, { failOn: "none" })
      .rotate() // auto-orient EXIF from HP camera
      .resize({
        width: maxDim,
        height: maxDim,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 82, effort: 4 });

    const { data, info } = await pipeline.toBuffer({ resolveWithObject: true });
    outputBuffer = data;
    meta = info;
  } catch {
    throw new Error(
      "Format gambar tidak didukung atau file rusak. Gunakan JPG, PNG, WebP, atau AVIF."
    );
  }

  const root = getUploadRoot();
  const bucketDir = path.join(/*turbopackIgnore: true*/ root, bucket);
  fs.mkdirSync(/*turbopackIgnore: true*/ bucketDir, { recursive: true });

  const fileName = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}.webp`;
  const targetPath = path.join(/*turbopackIgnore: true*/ bucketDir, fileName);
  fs.writeFileSync(/*turbopackIgnore: true*/ targetPath, outputBuffer);

  return {
    url: `/api/uploads/${bucket}/${fileName}`,
    width: meta.width,
    height: meta.height,
    sizeBytes: meta.size,
    originalBytes: file.size,
  };
}

export function resolveUploadedFilePath(segments: string[]): string | null {
  if (segments.length !== 2) return null;
  const [bucket, fileName] = segments;
  if (!ALLOWED_BUCKETS.has(bucket as UploadBucket)) return null;
  if (!/^[a-zA-Z0-9._-]+$/.test(fileName) || fileName.includes("..")) {
    return null;
  }

  const root = getUploadRoot();
  const resolved = path.resolve(/*turbopackIgnore: true*/ root, bucket, fileName);
  if (!resolved.startsWith(root + path.sep)) return null;
  return resolved;
}

export function deleteUploadedFile(url: string | null | undefined): void {
  if (!url || !url.startsWith("/api/uploads/")) return;
  const relative = url.slice("/api/uploads/".length);
  const segments = relative.split("/").filter(Boolean);
  const filePath = resolveUploadedFilePath(segments);
  if (!filePath) return;

  try {
    if (fs.existsSync(/*turbopackIgnore: true*/ filePath)) {
      fs.unlinkSync(/*turbopackIgnore: true*/ filePath);
    }
  } catch {
    // Non-fatal cleanup error
  }
}
