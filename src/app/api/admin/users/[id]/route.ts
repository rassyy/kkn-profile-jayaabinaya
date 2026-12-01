import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import type { AdminRole, AdminUserPublic } from "@/lib/types";

function listUsers(): AdminUserPublic[] {
  const db = getDb();
  const rows = db
    .prepare(
      "SELECT id, username, display_name, role, created_at FROM admin_users ORDER BY created_at ASC"
    )
    .all();
  return rows.map((r) => ({
    id: String(r.id),
    username: String(r.username),
    displayName: String(r.display_name),
    role: String(r.role) as AdminRole,
    createdAt: String(r.created_at),
  }));
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const me = await getCurrentAdmin();
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (me.role !== "superadmin") {
    return NextResponse.json(
      { error: "Hanya Superadmin yang dapat mengubah akun." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM admin_users WHERE id = ?")
    .get(id);
  if (!existing) {
    return NextResponse.json(
      { error: "Akun tidak ditemukan." },
      { status: 404 }
    );
  }

  try {
    const body = (await request.json()) as {
      displayName?: string;
      role?: AdminRole;
      newPassword?: string;
    };

    const nextRole: AdminRole =
      body.role === "superadmin" || body.role === "editor"
        ? body.role
        : (String(existing.role) as AdminRole);

    if (
      String(existing.role) === "superadmin" &&
      nextRole !== "superadmin"
    ) {
      const superCount = Number(
        db
          .prepare(
            "SELECT COUNT(*) AS c FROM admin_users WHERE role = 'superadmin'"
          )
          .get()?.c ?? 0
      );
      if (superCount <= 1) {
        return NextResponse.json(
          { error: "Minimal harus tersisa 1 akun Superadmin." },
          { status: 400 }
        );
      }
    }

    const now = new Date().toISOString();
    const nextHash =
      body.newPassword && body.newPassword.length >= 6
        ? hashPassword(body.newPassword)
        : String(existing.password_hash);

    db.prepare(
      `UPDATE admin_users
       SET display_name = ?, role = ?, password_hash = ?, updated_at = ?
       WHERE id = ?`
    ).run(
      body.displayName?.trim() || String(existing.display_name),
      nextRole,
      nextHash,
      now,
      id
    );

    return NextResponse.json({ users: listUsers() });
  } catch {
    return NextResponse.json(
      { error: "Gagal memperbarui akun." },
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
  if (me.role !== "superadmin") {
    return NextResponse.json(
      { error: "Hanya Superadmin yang dapat menghapus akun." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  if (id === me.id) {
    return NextResponse.json(
      { error: "Tidak dapat menghapus akun yang sedang dipakai login." },
      { status: 400 }
    );
  }

  const db = getDb();
  const target = db
    .prepare("SELECT role FROM admin_users WHERE id = ?")
    .get(id);
  if (!target) {
    return NextResponse.json(
      { error: "Akun tidak ditemukan." },
      { status: 404 }
    );
  }

  if (String(target.role) === "superadmin") {
    const superCount = Number(
      db
        .prepare(
          "SELECT COUNT(*) AS c FROM admin_users WHERE role = 'superadmin'"
        )
        .get()?.c ?? 0
    );
    if (superCount <= 1) {
      return NextResponse.json(
        { error: "Minimal harus tersisa 1 akun Superadmin." },
        { status: 400 }
      );
    }
  }

  db.prepare("DELETE FROM admin_users WHERE id = ?").run(id);
  return NextResponse.json({ users: listUsers() });
}
