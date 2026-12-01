import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { readPolaroidsFromDb, revalidateKkmContent } from "@/lib/content";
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
    .prepare("SELECT * FROM polaroid_frames WHERE id = ?")
    .get(id);

  if (!existing) {
    return NextResponse.json(
      { error: "Frame polaroid tidak ditemukan." },
      { status: 404 }
    );
  }

  try {
    const body = (await request.json()) as {
      frameCode?: string;
      title?: string;
      caption?: string;
      dateStamp?: string;
      location?: string;
      tiltDeg?: number;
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
      `UPDATE polaroid_frames
       SET frame_code = ?, title = ?, caption = ?, date_stamp = ?,
           location = ?, tilt_deg = ?, tone = ?, image_url = ?,
           sort_order = ?, updated_at = ?
       WHERE id = ?`
    ).run(
      body.frameCode?.trim() || String(existing.frame_code),
      body.title?.trim() || String(existing.title),
      body.caption !== undefined
        ? body.caption.trim()
        : String(existing.caption),
      body.dateStamp?.trim() || String(existing.date_stamp),
      body.location?.trim() || String(existing.location),
      typeof body.tiltDeg === "number"
        ? body.tiltDeg
        : Number(existing.tilt_deg),
      body.tone?.trim() || String(existing.tone),
      nextImage ?? null,
      typeof body.sortOrder === "number"
        ? body.sortOrder
        : Number(existing.sort_order),
      now,
      id
    );

    revalidateKkmContent();
    return NextResponse.json({ items: readPolaroidsFromDb() });
  } catch {
    return NextResponse.json(
      { error: "Gagal memperbarui polaroid." },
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
  const count = Number(
    db.prepare("SELECT COUNT(*) AS c FROM polaroid_frames").get()?.c ?? 0
  );
  if (count <= 1) {
    return NextResponse.json(
      { error: "Minimal harus ada 1 frame polaroid di deck." },
      { status: 400 }
    );
  }

  const existing = db
    .prepare("SELECT image_url FROM polaroid_frames WHERE id = ?")
    .get(id);
  if (!existing) {
    return NextResponse.json(
      { error: "Frame polaroid tidak ditemukan." },
      { status: 404 }
    );
  }

  deleteUploadedFile(existing.image_url ? String(existing.image_url) : null);
  db.prepare("DELETE FROM polaroid_frames WHERE id = ?").run(id);

  revalidateKkmContent();
  return NextResponse.json({ items: readPolaroidsFromDb() });
}
