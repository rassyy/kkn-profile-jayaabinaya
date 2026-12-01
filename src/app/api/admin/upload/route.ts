import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { saveOptimizedImage, type UploadBucket } from "@/lib/uploads";

export async function POST(request: Request) {
  const user = await getCurrentAdmin();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const bucket = String(formData.get("bucket") || "gallery") as UploadBucket;

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "File gambar tidak ditemukan." },
        { status: 400 }
      );
    }

    const result = await saveOptimizedImage(file, bucket);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal memproses upload gambar.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
