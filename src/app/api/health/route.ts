import { connection } from "next/server";
import { getDb } from "@/lib/db";

export async function GET() {
  await connection();
  try {
    getDb().prepare("SELECT 1").get();
    return Response.json({ ok: true, status: "healthy" });
  } catch {
    return Response.json({ ok: false, status: "db_error" }, { status: 500 });
  }
}
