import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { readRoutinesFromDb, revalidateKkmContent } from "@/lib/content";

export async function POST(request: Request) {
  const me = await getCurrentAdmin();
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await request.json()) as {
      number?: string;
      title?: string;
      description?: string;
      target?: string;
      weeks?: number[];
    };

    const title = body.title?.trim();
    if (!title) {
      return NextResponse.json(
        { error: "Judul kegiatan rutin wajib diisi." },
        { status: 400 }
      );
    }

    const db = getDb();
    const maxOrder = Number(
      db
        .prepare(
          "SELECT COALESCE(MAX(sort_order), -1) AS max_o FROM routine_activities"
        )
        .get()?.max_o ?? -1
    );
    const count = Number(
      db.prepare("SELECT COUNT(*) AS c FROM routine_activities").get()?.c ?? 0
    );

    const id = `rut-${crypto.randomBytes(4).toString("hex")}`;
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO routine_activities (
        id, sort_order, number, title, description, target, weeks_json, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      maxOrder + 1,
      body.number?.trim() || `R${count + 1}`,
      title,
      body.description?.trim() || "",
      body.target?.trim() || "Masyarakat Desa Gadungan",
      JSON.stringify(
        Array.isArray(body.weeks) && body.weeks.length > 0
          ? body.weeks
          : [1, 2, 3, 4, 5, 6]
      ),
      now
    );

    revalidateKkmContent();
    return NextResponse.json(
      { id, items: readRoutinesFromDb() },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Gagal menambah kegiatan rutin." },
      { status: 400 }
    );
  }
}
