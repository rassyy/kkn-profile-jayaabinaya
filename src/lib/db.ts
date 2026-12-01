import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { TEAM_MEMBERS } from "@/data/team";
import { FLAGSHIP_PROGRAMS, ROUTINE_ACTIVITIES } from "@/data/programs";
import { BENTO_ARCHIVE, POLAROID_STACK } from "@/data/gallery";
import { SITE_INFO } from "@/data/site";
import { hashPassword } from "./password";
import type { SiteSettingsData } from "./types";

export function getDataDir(): string {
  const dir = process.env.DATA_DIR || path.join(process.cwd(), "data");
  fs.mkdirSync(/*turbopackIgnore: true*/ dir, { recursive: true });
  return path.resolve(/*turbopackIgnore: true*/ dir);
}

const globalForDb = globalThis as unknown as {
  __kkmSqliteDb?: DatabaseSync;
};

export function getDefaultSiteSettings(): SiteSettingsData {
  return {
    groupName: SITE_INFO.groupName,
    programLabel: SITE_INFO.programLabel,
    institution: SITE_INFO.institution,
    institutionShort: SITE_INFO.institutionShort,
    village: SITE_INFO.village,
    subdistrict: SITE_INFO.subdistrict,
    regency: SITE_INFO.regency,
    province: SITE_INFO.province,
    address: SITE_INFO.address,
    coordinates: SITE_INFO.coordinates,
    location: { ...SITE_INFO.location },
    periodLabel: SITE_INFO.periodLabel,
    startDateISO: SITE_INFO.startDateISO,
    endDateISO: SITE_INFO.endDateISO,
    totalWeeks: SITE_INFO.totalWeeks,
    dpl: { ...SITE_INFO.dpl },
    social: { ...SITE_INFO.social },
    villageWebsiteSlot: {
      status: SITE_INFO.villageWebsiteSlot.status,
      plannedDomain: SITE_INFO.villageWebsiteSlot.plannedDomain,
      url: SITE_INFO.villageWebsiteSlot.url,
    },
  };
}

function initSchemaAndSeed(db: DatabaseSync): void {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;

    CREATE TABLE IF NOT EXISTS admin_users (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL UNIQUE COLLATE NOCASE,
      display_name TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('superadmin', 'editor')),
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS team_members (
      id TEXT PRIMARY KEY,
      sort_order INTEGER NOT NULL DEFAULT 0,
      serial_code TEXT NOT NULL,
      name TEXT NOT NULL,
      short_name TEXT NOT NULL,
      initials TEXT NOT NULL,
      nim TEXT NOT NULL,
      program_studi TEXT NOT NULL,
      division_id TEXT NOT NULL,
      role TEXT NOT NULL,
      is_lead INTEGER NOT NULL DEFAULT 0,
      quote TEXT NOT NULL,
      candid_caption TEXT NOT NULL,
      focus_tag TEXT NOT NULL,
      instagram TEXT,
      photo_formal TEXT,
      photo_candid TEXT,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS polaroid_frames (
      id TEXT PRIMARY KEY,
      sort_order INTEGER NOT NULL DEFAULT 0,
      frame_code TEXT NOT NULL,
      title TEXT NOT NULL,
      caption TEXT NOT NULL,
      date_stamp TEXT NOT NULL,
      location TEXT NOT NULL,
      tilt_deg REAL NOT NULL DEFAULT 0,
      tone TEXT NOT NULL DEFAULT 'forest',
      image_url TEXT,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS bento_archive (
      id TEXT PRIMARY KEY,
      sort_order INTEGER NOT NULL DEFAULT 0,
      code TEXT NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      date_label TEXT NOT NULL,
      description TEXT NOT NULL,
      span_class TEXT NOT NULL DEFAULT 'md:col-span-1 md:row-span-1',
      tone TEXT NOT NULL DEFAULT 'forest',
      image_url TEXT,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS flagship_programs (
      id TEXT PRIMARY KEY,
      sort_order INTEGER NOT NULL DEFAULT 0,
      number TEXT NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'direncanakan',
      weeks_json TEXT NOT NULL,
      weeks_label TEXT NOT NULL,
      summary TEXT NOT NULL,
      activities_json TEXT NOT NULL,
      target_audience TEXT NOT NULL,
      featured INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS routine_activities (
      id TEXT PRIMARY KEY,
      sort_order INTEGER NOT NULL DEFAULT 0,
      number TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      target TEXT NOT NULL,
      weeks_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  const now = new Date().toISOString();

  // Seed default superadmin if no users exist
  const adminCount = Number(
    db.prepare("SELECT COUNT(*) AS count FROM admin_users").get()?.count ?? 0
  );
  if (adminCount === 0) {
    const defaultUsername = (
      process.env.ADMIN_DEFAULT_USERNAME || "rasya"
    ).trim();
    const defaultPassword =
      process.env.ADMIN_DEFAULT_PASSWORD || "jayaabinaya2026";
    const defaultDisplay =
      process.env.ADMIN_DEFAULT_NAME || "Rasya (Superadmin PDD)";

    db.prepare(
      `INSERT INTO admin_users (id, username, display_name, role, password_hash, created_at, updated_at)
       VALUES (?, ?, ?, 'superadmin', ?, ?, ?)`
    ).run(
      crypto.randomUUID(),
      defaultUsername,
      defaultDisplay,
      hashPassword(defaultPassword),
      now,
      now
    );
  }

  // Seed team members
  const teamCount = Number(
    db.prepare("SELECT COUNT(*) AS count FROM team_members").get()?.count ?? 0
  );
  if (teamCount === 0) {
    const stmt = db.prepare(`
      INSERT INTO team_members (
        id, sort_order, serial_code, name, short_name, initials, nim,
        program_studi, division_id, role, is_lead, quote, candid_caption,
        focus_tag, instagram, photo_formal, photo_candid, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    TEAM_MEMBERS.forEach((m, idx) => {
      stmt.run(
        m.id,
        idx,
        m.serialCode,
        m.name,
        m.shortName,
        m.initials,
        m.nim,
        m.programStudi,
        m.divisionId,
        m.role,
        m.isLead ? 1 : 0,
        m.quote,
        m.candidCaption,
        m.focusTag,
        m.instagram ?? null,
        m.photoFormal,
        m.photoCandid,
        now
      );
    });
  }

  // Seed polaroid stack
  const polaroidCount = Number(
    db.prepare("SELECT COUNT(*) AS count FROM polaroid_frames").get()?.count ?? 0
  );
  if (polaroidCount === 0) {
    const stmt = db.prepare(`
      INSERT INTO polaroid_frames (
        id, sort_order, frame_code, title, caption, date_stamp,
        location, tilt_deg, tone, image_url, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    POLAROID_STACK.forEach((p, idx) => {
      stmt.run(
        p.id,
        idx,
        p.frameCode,
        p.title,
        p.caption,
        p.dateStamp,
        p.location,
        p.tiltDeg,
        p.tone,
        p.imageUrl,
        now
      );
    });
  }

  // Seed bento archive
  const bentoCount = Number(
    db.prepare("SELECT COUNT(*) AS count FROM bento_archive").get()?.count ?? 0
  );
  if (bentoCount === 0) {
    const stmt = db.prepare(`
      INSERT INTO bento_archive (
        id, sort_order, code, title, category, date_label,
        description, span_class, tone, image_url, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    BENTO_ARCHIVE.forEach((b, idx) => {
      stmt.run(
        b.id,
        idx,
        b.code,
        b.title,
        b.category,
        b.dateLabel,
        b.description,
        b.spanClass,
        b.tone,
        b.imageUrl,
        now
      );
    });
  }

  // Seed flagship programs
  const programCount = Number(
    db.prepare("SELECT COUNT(*) AS count FROM flagship_programs").get()
      ?.count ?? 0
  );
  if (programCount === 0) {
    const stmt = db.prepare(`
      INSERT INTO flagship_programs (
        id, sort_order, number, title, category, status, weeks_json,
        weeks_label, summary, activities_json, target_audience, featured, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    FLAGSHIP_PROGRAMS.forEach((p, idx) => {
      stmt.run(
        p.id,
        idx,
        p.number,
        p.title,
        p.category,
        p.status,
        JSON.stringify(p.weeks),
        p.weeksLabel,
        p.summary,
        JSON.stringify(p.activities),
        p.targetAudience,
        p.featured ? 1 : 0,
        now
      );
    });
  }

  // Seed routine activities
  const routineCount = Number(
    db.prepare("SELECT COUNT(*) AS count FROM routine_activities").get()
      ?.count ?? 0
  );
  if (routineCount === 0) {
    const stmt = db.prepare(`
      INSERT INTO routine_activities (
        id, sort_order, number, title, description, target, weeks_json, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    ROUTINE_ACTIVITIES.forEach((r, idx) => {
      stmt.run(
        r.id,
        idx,
        r.number,
        r.title,
        r.description,
        r.target,
        JSON.stringify(r.weeks),
        now
      );
    });
  }

  // Seed site settings
  const siteRow = db
    .prepare("SELECT key FROM site_settings WHERE key = 'site_info'")
    .get();
  if (!siteRow) {
    db.prepare(
      "INSERT INTO site_settings (key, value_json, updated_at) VALUES ('site_info', ?, ?)"
    ).run(JSON.stringify(getDefaultSiteSettings()), now);
  }
}

export function getDb(): DatabaseSync {
  if (!globalForDb.__kkmSqliteDb) {
    const dbPath = path.join(getDataDir(), "kkm.db");
    const db = new DatabaseSync(dbPath);
    initSchemaAndSeed(db);
    globalForDb.__kkmSqliteDb = db;
  }
  return globalForDb.__kkmSqliteDb;
}
