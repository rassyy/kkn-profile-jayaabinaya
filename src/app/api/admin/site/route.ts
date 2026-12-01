import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { readSiteSettingsFromDb, revalidateKkmContent } from "@/lib/content";
import type { SiteSettingsData } from "@/lib/types";

export async function GET() {
  const me = await getCurrentAdmin();
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ site: readSiteSettingsFromDb() });
}

export async function PATCH(request: Request) {
  const me = await getCurrentAdmin();
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await request.json()) as Partial<SiteSettingsData>;
    const current = readSiteSettingsFromDb();

    const next: SiteSettingsData = {
      ...current,
      ...body,
      location: {
        ...current.location,
        ...(body.location ?? {}),
      },
      dpl: {
        ...current.dpl,
        ...(body.dpl ?? {}),
      },
      social: {
        ...current.social,
        ...(body.social ?? {}),
      },
      villageWebsiteSlot: {
        ...current.villageWebsiteSlot,
        ...(body.villageWebsiteSlot ?? {}),
        url:
          body.villageWebsiteSlot?.url !== undefined
            ? body.villageWebsiteSlot.url?.trim() || null
            : current.villageWebsiteSlot.url,
      },
    };

    const db = getDb();
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO site_settings (key, value_json, updated_at)
       VALUES ('site_info', ?, ?)
       ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`
    ).run(JSON.stringify(next), now);

    revalidateKkmContent();
    return NextResponse.json({ site: next });
  } catch {
    return NextResponse.json(
      { error: "Gagal menyimpan pengaturan situs." },
      { status: 400 }
    );
  }
}
