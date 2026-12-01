import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { readBentoArchiveFromDb, revalidateKkmContent } from "@/lib/content";

export async function GET() {
  const me = await getCurrentAdmin();
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ items: readBentoArchiveFromDb() });
}

export async function POST(request: Request) {
  const me = await getCurrentAdmin();
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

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
    };

    const title = body.title?.trim();
    if (!title) {
      return NextResponse.json(
        { error: "Judul arsip wajib diisi." },
        { status: 400 }
      );
    }

    const db = getDb();
    const maxOrder = Number(
      db
        .prepare("SELECT COALESCE(MAX(sort_order), -1) AS max_o FROM bento_archive")
        .get()?.max_o ?? -1
    );
    const count = Number(
      db.prepare("SELECT COUNT(*) AS c FROM bento_archive").get()?.c ?? 0
    );

    const id = `arc-${crypto.randomBytes(4).toString("hex")}`;
    const code =
      body.code?.trim() || `ARC-${String(count + 1).padStart(2, "0")}`;
    const validCategories = ["Pra-KKM", "Proker", "Warga", "Kebersamaan"];
    const category = validCategories.includes(body.category || "")
      ? body.category!
      : "Proker";
    const validTones = ["forest", "gold", "cream-ink", "moss"];
    const tone = validTones.includes(body.tone || "") ? body.tone! : "forest";
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO bento_archive (
        id, sort_order, code, title, category, date_label,
        description, span_class, tone, image_url, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      maxOrder + 1,
      code,
      title,
      category,
      body.dateLabel?.trim() || "Des 2026",
      body.description?.trim() || "",
      body.spanClass?.trim() || "md:col-span-1 md:row-span-1",
      tone,
      body.imageUrl ?? null,
      now
    );

    revalidateKkmContent();
    return NextResponse.json(
      { id, items: readBentoArchiveFromDb() },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Gagal menambah arsip kegiatan." },
      { status: 400 }
    );
  }
}
