import crypto from "node:crypto";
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

export async function GET() {
  const me = await getCurrentAdmin();
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (me.role !== "superadmin") {
    return NextResponse.json(
      { error: "Hanya Superadmin yang dapat mengelola akun." },
      { status: 403 }
    );
  }
  return NextResponse.json({ users: listUsers() });
}

export async function POST(request: Request) {
  const me = await getCurrentAdmin();
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (me.role !== "superadmin") {
    return NextResponse.json(
      { error: "Hanya Superadmin yang dapat menambah akun." },
      { status: 403 }
    );
  }

  try {
    const body = (await request.json()) as {
      username?: string;
      displayName?: string;
      password?: string;
      role?: string;
    };

    const username = (body.username || "").trim().toLowerCase();
    const displayName = (body.displayName || "").trim();
    const password = body.password || "";
    const role: AdminRole =
      body.role === "superadmin" ? "superadmin" : "editor";

    if (!/^[a-z0-9._-]{3,32}$/.test(username)) {
      return NextResponse.json(
        {
          error:
            "Username harus 3–32 karakter (huruf kecil, angka, titik, garis bawah, atau strip).",
        },
        { status: 400 }
      );
    }

    if (!displayName) {
      return NextResponse.json(
        { error: "Nama tampilan wajib diisi." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password minimal 6 karakter." },
        { status: 400 }
      );
    }

    const db = getDb();
    const exists = db
      .prepare(
        "SELECT id FROM admin_users WHERE username = ? COLLATE NOCASE"
      )
      .get(username);
    if (exists) {
      return NextResponse.json(
        { error: `Username "${username}" sudah terdaftar.` },
        { status: 409 }
      );
    }

    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO admin_users (id, username, display_name, role, password_hash, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(
      crypto.randomUUID(),
      username,
      displayName,
      role,
      hashPassword(password),
      now,
      now
    );

    return NextResponse.json({ users: listUsers() }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Gagal menambah akun admin." },
      { status: 400 }
    );
  }
}
