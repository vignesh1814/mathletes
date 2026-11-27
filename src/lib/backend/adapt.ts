import { TEAMS, type Person } from "@/content/site";
import type { Profile } from "./types";

export const CURRENT_COHORT = "2026-27";

const ROLE_LABEL = { member: "Member", core: "Core member", alumni: "Alumni", admin: "MATLAB Student Ambassador" } as const;

/** A member profile from the database, shaped like the site's team entries. */
export function profileToPerson(p: Profile): Person {
  const team = (TEAMS as readonly string[]).includes(p.team ?? "") ? (p.team as Person["team"]) : "Technical";
  return {
    name: p.name || p.email.split("@")[0],
    position: p.position || ROLE_LABEL[p.role],
    team,
    branch: p.branch || "Branch not set",
    year: (p.year ?? 1) as Person["year"],
    role: p.role,
    focus: p.bio ?? "",
    cohort: CURRENT_COHORT,
    photo: p.photo ?? undefined,
    links: p.links,
  };
}
