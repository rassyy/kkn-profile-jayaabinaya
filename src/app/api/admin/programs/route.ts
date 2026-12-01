import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { readProgramsFromDb, revalidateKkmContent } from "@/lib/content";

export async function GET() {
  const me = await getCurrentAdmin();
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ items: readProgramsFromDb() });
}

export async function POST(request: Request) {
  const me = await getCurrentAdmin();
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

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

    const title = body.title?.trim();
    if (!title) {
      return NextResponse.json(
        { error: "Judul program kerja wajib diisi." },
        { status: 400 }
      );
    }

    const db = getDb();
    const maxOrder = Number(
      db
        .prepare(
          "SELECT COALESCE(MAX(sort_order), -1) AS max_o FROM flagship_programs"
        )
        .get()?.max_o ?? -1
    );
    const count = Number(
      db.prepare("SELECT COUNT(*) AS c FROM flagship_programs").get()?.c ?? 0
    );

    const id = `prog-${crypto.randomBytes(4).toString("hex")}`;
    const validStatus = ["direncanakan", "berjalan", "selesai"];
    const status = validStatus.includes(body.status || "")
      ? body.status!
      : "direncanakan";
    const weeks =
      Array.isArray(body.weeks) && body.weeks.length > 0
        ? body.weeks.map(Number).filter((n) => n >= 1 && n <= 6)
        : [1];
    const activities = Array.isArray(body.activities)
      ? body.activities.map((a) => String(a).trim()).filter(Boolean)
      : [];
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO flagship_programs (
        id, sort_order, number, title, category, status, weeks_json,
        weeks_label, summary, activities_json, target_audience, featured, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      maxOrder + 1,
      body.number?.trim() || String(count + 1).padStart(2, "0"),
      title,
      body.category?.trim() || "Program Lapangan",
      status,
      JSON.stringify(weeks),
      body.weeksLabel?.trim() ||
        (weeks.length === 1
          ? `Mg ${weeks[0]}`
          : `Mg ${Math.min(...weeks)} — Mg ${Math.max(...weeks)}`),
      body.summary?.trim() || "",
      JSON.stringify(activities),
      body.targetAudience?.trim() || "Masyarakat Desa Gadungan",
      body.featured ? 1 : 0,
      now
    );

    revalidateKkmContent();
    return NextResponse.json(
      { id, items: readProgramsFromDb() },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Gagal menambah program kerja." },
      { status: 400 }
    );
  }
}
