import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { readTeamMembersFromDb, revalidateKkmContent } from "@/lib/content";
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
    .prepare("SELECT * FROM team_members WHERE id = ?")
    .get(id);

  if (!existing) {
    return NextResponse.json(
      { error: "Anggota tidak ditemukan." },
      { status: 404 }
    );
  }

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

    if (
      body.photoFormal !== undefined &&
      existing.photo_formal &&
      existing.photo_formal !== body.photoFormal
    ) {
      deleteUploadedFile(String(existing.photo_formal));
    }

    if (
      body.photoCandid !== undefined &&
      existing.photo_candid &&
      existing.photo_candid !== body.photoCandid
    ) {
      deleteUploadedFile(String(existing.photo_candid));
    }

    const now = new Date().toISOString();
    db.prepare(
      `UPDATE team_members
       SET name = ?, short_name = ?, initials = ?, nim = ?, program_studi = ?,
           division_id = ?, role = ?, is_lead = ?, quote = ?, candid_caption = ?,
           focus_tag = ?, instagram = ?, photo_formal = ?, photo_candid = ?, updated_at = ?
       WHERE id = ?`
    ).run(
      body.name?.trim() || String(existing.name),
      body.shortName?.trim() || String(existing.short_name),
      body.initials?.trim().toUpperCase() || String(existing.initials),
      body.nim?.trim() || String(existing.nim),
      body.programStudi?.trim() || String(existing.program_studi),
      body.divisionId?.trim() || String(existing.division_id),
      body.role?.trim() || String(existing.role),
      body.isLead !== undefined
        ? body.isLead
          ? 1
          : 0
        : Number(existing.is_lead),
      body.quote !== undefined ? body.quote.trim() : String(existing.quote),
      body.candidCaption !== undefined
        ? body.candidCaption.trim()
        : String(existing.candid_caption),
      body.focusTag?.trim() || String(existing.focus_tag),
      body.instagram !== undefined
        ? body.instagram.trim() || null
        : (existing.instagram as string | null),
      body.photoFormal !== undefined
        ? body.photoFormal
        : (existing.photo_formal as string | null),
      body.photoCandid !== undefined
        ? body.photoCandid
        : (existing.photo_candid as string | null),
      now,
      id
    );

    revalidateKkmContent();
    return NextResponse.json({ items: readTeamMembersFromDb() });
  } catch {
    return NextResponse.json(
      { error: "Gagal memperbarui data anggota." },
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
    db.prepare("SELECT COUNT(*) AS c FROM team_members").get()?.c ?? 0
  );
  if (count <= 1) {
    return NextResponse.json(
      { error: "Minimal harus ada 1 anggota tim." },
      { status: 400 }
    );
  }

  const existing = db
    .prepare("SELECT photo_formal, photo_candid FROM team_members WHERE id = ?")
    .get(id);
  if (!existing) {
    return NextResponse.json(
      { error: "Anggota tidak ditemukan." },
      { status: 404 }
    );
  }

  deleteUploadedFile(
    existing.photo_formal ? String(existing.photo_formal) : null
  );
  deleteUploadedFile(
    existing.photo_candid ? String(existing.photo_candid) : null
  );
  db.prepare("DELETE FROM team_members WHERE id = ?").run(id);

  revalidateKkmContent();
  return NextResponse.json({ items: readTeamMembersFromDb() });
}
