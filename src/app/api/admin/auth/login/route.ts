import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import {
  createSessionToken,
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      username?: string;
      password?: string;
    };
    const username = body.username?.trim() || "";
    const password = body.password || "";

    if (!username || !password) {
      return NextResponse.json(
        { error: "Username dan password wajib diisi." },
        { status: 400 }
      );
    }

    const db = getDb();
    const row = db
      .prepare(
        "SELECT id, username, display_name, role, password_hash, created_at FROM admin_users WHERE username = ? COLLATE NOCASE"
      )
      .get(username);

    if (!row || !verifyPassword(password, String(row.password_hash))) {
      return NextResponse.json(
        { error: "Username atau password salah." },
        { status: 401 }
      );
    }

    const token = createSessionToken(String(row.id));
    const response = NextResponse.json({
      user: {
        id: String(row.id),
        username: String(row.username),
        displayName: String(row.display_name),
        role: String(row.role),
        createdAt: String(row.created_at),
      },
    });

    response.cookies.set(
      SESSION_COOKIE_NAME,
      token,
      getSessionCookieOptions()
    );
    return response;
  } catch {
    return NextResponse.json(
      { error: "Permintaan login tidak valid." },
      { status: 400 }
    );
  }
}
