import { Suspense } from "react";
import { getCurrentAdmin } from "@/lib/auth";
import { getFreshKkmContent } from "@/lib/content";
import { getDb } from "@/lib/db";
import type { AdminRole, AdminUserPublic } from "@/lib/types";
import { AdminLoginClient } from "@/components/admin/AdminLoginClient";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

async function AdminGate() {
  const me = await getCurrentAdmin();

  if (!me) {
    return <AdminLoginClient />;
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

  return (
    <AdminDashboardClient
      initialMe={me}
      initialContent={content}
      initialUsers={users}
    />
  );
}

function AdminLoadingShell() {
  return (
    <div className="min-h-screen bg-[#FAF9F5] flex items-center justify-center text-[#0A2416]">
      <div className="flex flex-col items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-[#DF960A] animate-pulse" />
        <span className="font-mono text-xs text-[#0A2416]/55">
          Memuat Control Room...
        </span>
      </div>
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminLoadingShell />}>
      <AdminGate />
    </Suspense>
  );
}
