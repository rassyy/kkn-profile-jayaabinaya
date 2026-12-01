import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { readPolaroidsFromDb, revalidateKkmContent } from "@/lib/content";

export async function GET() {
  const me = await getCurrentAdmin();
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ items: readPolaroidsFromDb() });
}

export async function POST(request: Request) {
  const me = await getCurrentAdmin();
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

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
    };

    const title = body.title?.trim();
    if (!title) {
      return NextResponse.json(
        { error: "Judul polaroid wajib diisi." },
        { status: 400 }
      );
    }

    const db = getDb();
    const maxOrder = Number(
      db
        .prepare(
          "SELECT COALESCE(MAX(sort_order), -1) AS max_o FROM polaroid_frames"
        )
        .get()?.max_o ?? -1
    );
    const count = Number(
      db.prepare("SELECT COUNT(*) AS c FROM polaroid_frames").get()?.c ?? 0
    );

    const id = `pol-${crypto.randomBytes(4).toString("hex")}`;
    const validTones = ["forest", "gold", "sepia", "sage"];
    const tone = validTones.includes(body.tone || "") ? body.tone! : "forest";
    const tiltDeg =
      typeof body.tiltDeg === "number"
        ? body.tiltDeg
        : count % 2 === 0
          ? -3
          : 3;
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO polaroid_frames (
        id, sort_order, frame_code, title, caption, date_stamp,
        location, tilt_deg, tone, image_url, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      maxOrder + 1,
      body.frameCode?.trim() ||
        `ROLL 0${Math.floor(count / 4) + 1} // ${String(count + 1).padStart(2, "0")}A`,
      title,
      body.caption?.trim() || "",
      body.dateStamp?.trim() || "DES 2026",
      body.location?.trim() || "Desa Gadungan",
      tiltDeg,
      tone,
      body.imageUrl ?? null,
      now
    );

    revalidateKkmContent();
    return NextResponse.json(
      { id, items: readPolaroidsFromDb() },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Gagal menambah frame polaroid." },
      { status: 400 }
    );
  }
}
