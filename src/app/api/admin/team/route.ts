import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { readTeamMembersFromDb, revalidateKkmContent } from "@/lib/content";

export async function GET() {
  const me = await getCurrentAdmin();
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ items: readTeamMembersFromDb() });
}

export async function POST(request: Request) {
  const me = await getCurrentAdmin();
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await request.json()) as {
      name?: string;
      shortName?: string;
      initials?: string;
      nim?: string;
      programStudi?: string;
      divisionId?: string;
      role?: string;
      isLead?: boolean;
      quote?: string;
      candidCaption?: string;
      focusTag?: string;
      instagram?: string;
      photoFormal?: string | null;
      photoCandid?: string | null;
    };

    const name = body.name?.trim();
    if (!name) {
      return NextResponse.json(
        { error: "Nama anggota wajib diisi." },
        { status: 400 }
      );
    }

    const db = getDb();
    const maxOrder = Number(
      db
        .prepare("SELECT COALESCE(MAX(sort_order), -1) AS max_o FROM team_members")
        .get()?.max_o ?? -1
    );

    const slugBase = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 24);
    const id = `${slugBase || "member"}-${crypto.randomBytes(2).toString("hex")}`;
    const validDivs = ["bph", "pdd", "acara", "humas", "logistik"];
    const divisionId = validDivs.includes(body.divisionId || "")
      ? body.divisionId!
      : "acara";
    const initials =
      body.initials?.trim().toUpperCase() ||
      name
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() || "")
        .join("");

    const divCodeMap: Record<string, string> = {
      bph: "BPH",
      pdd: "PDD",
      acara: "ACR",
      humas: "HMS",
      logistik: "LOG",
    };

    const divCount = Number(
      db
        .prepare("SELECT COUNT(*) AS c FROM team_members WHERE division_id = ?")
        .get(divisionId)?.c ?? 0
    );
    const serialCode = `JA26 // ${divCodeMap[divisionId]}-${String(divCount + 1).padStart(2, "0")}`;
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO team_members (
        id, sort_order, serial_code, name, short_name, initials, nim,
        program_studi, division_id, role, is_lead, quote, candid_caption,
        focus_tag, instagram, photo_formal, photo_candid, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      maxOrder + 1,
      serialCode,
      name,
      body.shortName?.trim() || name.split(/\s+/)[0],
      initials,
      body.nim?.trim() || "-",
      body.programStudi?.trim() || "Teknik Informatika",
      divisionId,
      body.role?.trim() || "Anggota",
      body.isLead ? 1 : 0,
      body.quote?.trim() || "",
      body.candidCaption?.trim() || "",
      body.focusTag?.trim() || "Tim Lapangan",
      body.instagram?.trim() || "@kkm.jayaabinaya",
      body.photoFormal ?? null,
      body.photoCandid ?? null,
      now
    );

    revalidateKkmContent();
    return NextResponse.json(
      { id, items: readTeamMembersFromDb() },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Gagal menambah anggota." },
      { status: 400 }
    );
  }
}
