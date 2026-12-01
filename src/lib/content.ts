import { cacheLife, cacheTag, revalidatePath, revalidateTag } from "next/cache";
import { getDb, getDefaultSiteSettings } from "./db";
import type { DivisionId } from "@/data/divisions";
import type { TeamMember } from "@/data/team";
import type {
  FlagshipProgram,
  ProgramStatus,
  RoutineActivity,
} from "@/data/programs";
import type {
  BentoArchiveItem,
  GalleryCategory,
  PolaroidFrame,
} from "@/data/gallery";
import type { KkmContentPayload, SiteSettingsData } from "./types";

export const KKM_CONTENT_TAG = "kkm-content";

function safeParseJson<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== "string") return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function readTeamMembersFromDb(): TeamMember[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM team_members ORDER BY sort_order ASC, id ASC")
    .all();

  return rows.map((r) => ({
    id: String(r.id),
    serialCode: String(r.serial_code),
    name: String(r.name),
    shortName: String(r.short_name),
    initials: String(r.initials),
    nim: String(r.nim),
    programStudi: String(r.program_studi),
    divisionId: String(r.division_id) as DivisionId,
    role: String(r.role),
    isLead: Boolean(r.is_lead),
    quote: String(r.quote),
    candidCaption: String(r.candid_caption),
    focusTag: String(r.focus_tag),
    instagram: r.instagram ? String(r.instagram) : undefined,
    photoFormal: r.photo_formal ? String(r.photo_formal) : null,
    photoCandid: r.photo_candid ? String(r.photo_candid) : null,
  }));
}

export function readPolaroidsFromDb(): PolaroidFrame[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM polaroid_frames ORDER BY sort_order ASC, id ASC")
    .all();

  return rows.map((r) => ({
    id: String(r.id),
    frameCode: String(r.frame_code),
    title: String(r.title),
    caption: String(r.caption),
    dateStamp: String(r.date_stamp),
    location: String(r.location),
    tiltDeg: Number(r.tilt_deg),
    tone: String(r.tone) as PolaroidFrame["tone"],
    imageUrl: r.image_url ? String(r.image_url) : null,
  }));
}

export function readBentoArchiveFromDb(): BentoArchiveItem[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM bento_archive ORDER BY sort_order ASC, id ASC")
    .all();

  return rows.map((r) => ({
    id: String(r.id),
    code: String(r.code),
    title: String(r.title),
    category: String(r.category) as Exclude<GalleryCategory, "Semua">,
    dateLabel: String(r.date_label),
    description: String(r.description),
    spanClass: String(r.span_class),
    tone: String(r.tone) as BentoArchiveItem["tone"],
    imageUrl: r.image_url ? String(r.image_url) : null,
  }));
}

export function readProgramsFromDb(): FlagshipProgram[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM flagship_programs ORDER BY sort_order ASC, id ASC")
    .all();

  return rows.map((r) => ({
    id: String(r.id),
    number: String(r.number),
    title: String(r.title),
    category: String(r.category),
    status: String(r.status) as ProgramStatus,
    weeks: safeParseJson<number[]>(r.weeks_json, [1]),
    weeksLabel: String(r.weeks_label),
    summary: String(r.summary),
    activities: safeParseJson<string[]>(r.activities_json, []),
    targetAudience: String(r.target_audience),
    featured: Boolean(r.featured),
  }));
}

export function readRoutinesFromDb(): RoutineActivity[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM routine_activities ORDER BY sort_order ASC, id ASC")
    .all();

  return rows.map((r) => ({
    id: String(r.id),
    number: String(r.number),
    title: String(r.title),
    description: String(r.description),
    target: String(r.target),
    weeks: safeParseJson<number[]>(r.weeks_json, [1, 2, 3, 4, 5, 6]),
  }));
}

export function readSiteSettingsFromDb(): SiteSettingsData {
  const db = getDb();
  const defaults = getDefaultSiteSettings();
  const row = db
    .prepare("SELECT value_json FROM site_settings WHERE key = 'site_info'")
    .get();

  if (!row) return defaults;
  const parsed = safeParseJson<Partial<SiteSettingsData>>(row.value_json, {});

  return {
    ...defaults,
    ...parsed,
    location: {
      ...defaults.location,
      ...(parsed.location ?? {}),
    },
    dpl: {
      ...defaults.dpl,
      ...(parsed.dpl ?? {}),
    },
    social: {
      ...defaults.social,
      ...(parsed.social ?? {}),
    },
    villageWebsiteSlot: {
      ...defaults.villageWebsiteSlot,
      ...(parsed.villageWebsiteSlot ?? {}),
    },
  };
}

export function getFreshKkmContent(): KkmContentPayload {
  return {
    team: readTeamMembersFromDb(),
    polaroids: readPolaroidsFromDb(),
    bentoArchive: readBentoArchiveFromDb(),
    programs: readProgramsFromDb(),
    routines: readRoutinesFromDb(),
    site: readSiteSettingsFromDb(),
  };
}

export async function getCachedKkmContent(): Promise<KkmContentPayload> {
  "use cache";
  cacheLife("hours");
  cacheTag(KKM_CONTENT_TAG);
  return getFreshKkmContent();
}

export function revalidateKkmContent(): void {
  revalidateTag(KKM_CONTENT_TAG, "max");
  revalidatePath("/");
}
