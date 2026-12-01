import type { TeamMember } from "@/data/team";
import type { FlagshipProgram, RoutineActivity } from "@/data/programs";
import type { BentoArchiveItem, PolaroidFrame } from "@/data/gallery";

export type AdminRole = "superadmin" | "editor";

export interface AdminUserPublic {
  id: string;
  username: string;
  displayName: string;
  role: AdminRole;
  createdAt: string;
}

export interface SiteSettingsData {
  groupName: string;
  programLabel: string;
  institution: string;
  institutionShort: string;
  village: string;
  subdistrict: string;
  regency: string;
  province: string;
  address: string;
  coordinates: string;
  location: {
    lat: number;
    lng: number;
    label: string;
    distanceFromCampus: string;
    googleMapsUrl: string;
    googleEarthUrl: string;
  };
  periodLabel: string;
  startDateISO: string;
  endDateISO: string;
  totalWeeks: number;
  dpl: {
    name: string;
    nip: string;
    role: string;
  };
  social: {
    handle: string;
    instagramUrl: string;
    tiktokUrl: string;
    email: string;
  };
  villageWebsiteSlot: {
    status: "IN DEVELOPMENT" | "LIVE" | "MAINTENANCE";
    plannedDomain: string;
    url: string | null;
  };
}

export interface KkmContentPayload {
  team: TeamMember[];
  polaroids: PolaroidFrame[];
  bentoArchive: BentoArchiveItem[];
  programs: FlagshipProgram[];
  routines: RoutineActivity[];
  site: SiteSettingsData;
}
