import fs from "node:fs";
import { connection } from "next/server";
import { resolveUploadedFilePath } from "@/lib/uploads";

export async function GET(
  _request: Request,
  context: { params: Promise<{ path: string[] }> }
) {
  await connection();
  const { path: segments } = await context.params;
  const filePath = resolveUploadedFilePath(segments);

  if (!filePath || !fs.existsSync(filePath)) {
    return new Response("Not Found", { status: 404 });
  }

  const buffer = fs.readFileSync(filePath);
  const ext = filePath.split(".").pop()?.toLowerCase();
  const contentType =
    ext === "webp"
      ? "image/webp"
      : ext === "png"
        ? "image/png"
        : ext === "jpg" || ext === "jpeg"
          ? "image/jpeg"
          : "application/octet-stream";

  return new Response(buffer, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
