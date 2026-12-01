import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";

export async function GET() {
  const user = await getCurrentAdmin();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ user });
}

export async function PATCH(request: Request) {
  const user = await getCurrentAdmin();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      displayName?: string;
      currentPassword?: string;
      newPassword?: string;
    };

    const db = getDb();
    const now = new Date().toISOString();

    if (body.newPassword) {
      if (body.newPassword.length < 6) {
        return NextResponse.json(
          { error: "Password baru minimal 6 karakter." },
          { status: 400 }
        );
      }
      const row = db
        .prepare("SELECT password_hash FROM admin_users WHERE id = ?")
        .get(user.id);
      if (
        !row ||
        !body.currentPassword ||
        !verifyPassword(body.currentPassword, String(row.password_hash))
      ) {
        return NextResponse.json(
          { error: "Password saat ini tidak sesuai." },
          { status: 400 }
        );
      }
      db.prepare(
        "UPDATE admin_users SET password_hash = ?, updated_at = ? WHERE id = ?"
      ).run(hashPassword(body.newPassword), now, user.id);
    }

    if (body.displayName && body.displayName.trim()) {
      db.prepare(
        "UPDATE admin_users SET display_name = ?, updated_at = ? WHERE id = ?"
      ).run(body.displayName.trim(), now, user.id);
    }

    const updated = await getCurrentAdmin();
    return NextResponse.json({ user: updated });
  } catch {
    return NextResponse.json(
      { error: "Gagal memperbarui profil akun." },
      { status: 400 }
    );
  }
}
