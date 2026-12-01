import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { readProgramsFromDb, revalidateKkmContent } from "@/lib/content";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const me = await getCurrentAdmin();
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM flagship_programs WHERE id = ?")
    .get(id);

  if (!existing) {
    return NextResponse.json(
      { error: "Program kerja tidak ditemukan." },
      { status: 404 }
    );
  }

  try {
    const body = (await request.json()) as {
      number?: string;
      title?: string;
      category?: string;
      status?: string;
      weeks?: number[];
      weeksLabel?: string;
      summary?: string;
      activities?: string[];
      targetAudience?: string;
      featured?: boolean;
    };

    const validStatus = ["direncanakan", "berjalan", "selesai"];
    const nextStatus =
      body.status && validStatus.includes(body.status)
        ? body.status
        : String(existing.status);
    const nextWeeksJson = Array.isArray(body.weeks)
      ? JSON.stringify(body.weeks.map(Number).filter((n) => n >= 1 && n <= 6))
      : String(existing.weeks_json);
    const nextActivitiesJson = Array.isArray(body.activities)
      ? JSON.stringify(
          body.activities.map((a) => String(a).trim()).filter(Boolean)
        )
      : String(existing.activities_json);
    const now = new Date().toISOString();

    db.prepare(
      `UPDATE flagship_programs
       SET number = ?, title = ?, category = ?, status = ?, weeks_json = ?,
           weeks_label = ?, summary = ?, activities_json = ?,
           target_audience = ?, featured = ?, updated_at = ?
       WHERE id = ?`
    ).run(
      body.number?.trim() || String(existing.number),
      body.title?.trim() || String(existing.title),
      body.category?.trim() || String(existing.category),
      nextStatus,
      nextWeeksJson,
      body.weeksLabel?.trim() || String(existing.weeks_label),
      body.summary !== undefined
        ? body.summary.trim()
        : String(existing.summary),
      nextActivitiesJson,
      body.targetAudience?.trim() || String(existing.target_audience),
      body.featured !== undefined
        ? body.featured
          ? 1
          : 0
        : Number(existing.featured),
      now,
      id
    );

    revalidateKkmContent();
    return NextResponse.json({ items: readProgramsFromDb() });
  } catch {
    return NextResponse.json(
      { error: "Gagal memperbarui program kerja." },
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
    db.prepare("SELECT COUNT(*) AS c FROM flagship_programs").get()?.c ?? 0
  );
  if (count <= 1) {
    return NextResponse.json(
      { error: "Minimal harus ada 1 program kerja." },
      { status: 400 }
    );
  }

  db.prepare("DELETE FROM flagship_programs WHERE id = ?").run(id);
  revalidateKkmContent();
  return NextResponse.json({ items: readProgramsFromDb() });
}
