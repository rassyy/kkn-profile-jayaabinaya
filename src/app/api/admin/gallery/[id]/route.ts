import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { readBentoArchiveFromDb, revalidateKkmContent } from "@/lib/content";
import { deleteUploadedFile } from "@/lib/uploads";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const me = await getCurrentAdmin();
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM bento_archive WHERE id = ?")
    .get(id);

  if (!existing) {
    return NextResponse.json(
      { error: "Arsip tidak ditemukan." },
      { status: 404 }
    );
  }

  try {
    const body = (await request.json()) as {
      title?: string;
      code?: string;
      category?: string;
      dateLabel?: string;
      description?: string;
      spanClass?: string;
      tone?: string;
      imageUrl?: string | null;
      sortOrder?: number;
    };

    const nextImage =
      body.imageUrl !== undefined
        ? body.imageUrl
        : (existing.image_url as string | null);

    if (
      body.imageUrl !== undefined &&
      existing.image_url &&
      existing.image_url !== body.imageUrl
    ) {
      deleteUploadedFile(String(existing.image_url));
    }

    const now = new Date().toISOString();
    db.prepare(
      `UPDATE bento_archive
       SET code = ?, title = ?, category = ?, date_label = ?,
           description = ?, span_class = ?, tone = ?, image_url = ?,
           sort_order = ?, updated_at = ?
       WHERE id = ?`
    ).run(
      body.code?.trim() || String(existing.code),
      body.title?.trim() || String(existing.title),
      body.category?.trim() || String(existing.category),
      body.dateLabel?.trim() || String(existing.date_label),
      body.description !== undefined
        ? body.description.trim()
        : String(existing.description),
      body.spanClass?.trim() || String(existing.span_class),
      body.tone?.trim() || String(existing.tone),
      nextImage ?? null,
      typeof body.sortOrder === "number"
        ? body.sortOrder
        : Number(existing.sort_order),
      now,
      id
    );

    revalidateKkmContent();
    return NextResponse.json({ items: readBentoArchiveFromDb() });
  } catch {
    return NextResponse.json(
      { error: "Gagal memperbarui arsip." },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const me = await getCurrentAdmin();
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const db = getDb();
  const existing = db
    .prepare("SELECT image_url FROM bento_archive WHERE id = ?")
    .get(id);

  if (!existing) {
    return NextResponse.json(
      { error: "Arsip tidak ditemukan." },
      { status: 404 }
    );
  }

  deleteUploadedFile(existing.image_url ? String(existing.image_url) : null);
  db.prepare("DELETE FROM bento_archive WHERE id = ?").run(id);

  revalidateKkmContent();
  return NextResponse.json({ items: readBentoArchiveFromDb() });
}
