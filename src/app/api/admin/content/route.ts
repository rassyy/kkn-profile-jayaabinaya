import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { getFreshKkmContent } from "@/lib/content";
import { getDb } from "@/lib/db";
import type { AdminRole, AdminUserPublic } from "@/lib/types";

export async function GET() {
  const me = await getCurrentAdmin();
  if (!me) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const content = getFreshKkmContent();
  let users: AdminUserPublic[] = [];

  if (me.role === "superadmin") {
    const db = getDb();
    const rows = db
      .prepare(
        "SELECT id, username, display_name, role, created_at FROM admin_users ORDER BY created_at ASC"
      )
      .all();
    users = rows.map((r) => ({
      id: String(r.id),
      username: String(r.username),
      displayName: String(r.display_name),
      role: String(r.role) as AdminRole,
      createdAt: String(r.created_at),
    }));
  }

  return NextResponse.json({ me, content, users });
}
