import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { readRoutinesFromDb, revalidateKkmContent } from "@/lib/content";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const me = await getCurrentAdmin();
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM routine_activities WHERE id = ?")
    .get(id);

  if (!existing) {
    return NextResponse.json(
      { error: "Kegiatan rutin tidak ditemukan." },
      { status: 404 }
    );
  }

  try {
    const body = (await request.json()) as {
      number?: string;
      title?: string;
      description?: string;
      target?: string;
      weeks?: number[];
    };

    const now = new Date().toISOString();
    db.prepare(
      `UPDATE routine_activities
       SET number = ?, title = ?, description = ?, target = ?, weeks_json = ?, updated_at = ?
       WHERE id = ?`
    ).run(
      body.number?.trim() || String(existing.number),
      body.title?.trim() || String(existing.title),
      body.description !== undefined
        ? body.description.trim()
        : String(existing.description),
      body.target?.trim() || String(existing.target),
      Array.isArray(body.weeks)
        ? JSON.stringify(body.weeks)
        : String(existing.weeks_json),
      now,
      id
    );

    revalidateKkmContent();
    return NextResponse.json({ items: readRoutinesFromDb() });
  } catch {
    return NextResponse.json(
      { error: "Gagal memperbarui kegiatan rutin." },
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
  db.prepare("DELETE FROM routine_activities WHERE id = ?").run(id);
  revalidateKkmContent();
  return NextResponse.json({ items: readRoutinesFromDb() });
}
