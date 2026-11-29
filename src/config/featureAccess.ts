/**
 * Feature control: which pages the Super Admin has switched off for a school.
 *
 * A switched-off page is saved in `school.off` as "Role:pageId", for example "Teacher:homework".
 * That page then disappears from that role's menu in that school (and its address no longer opens).
 *
 * Older databases saved whole modules instead (for example "campus"). `switchedOffFeatures`
 * converts those, so nothing that was switched off comes back on.
 */

import type { Role } from "@/shared/types/domain";

/** The three groups shown as buttons on the Feature control page. */
export const FEATURE_ROLES: { role: Role; label: string; detail: string }[] = [
  { role: "Parent / Student", label: "Parents / Students", detail: "What families and students can open" },
  { role: "Teacher", label: "Teachers", detail: "What teachers can open" },
  { role: "Admin", label: "Admins", detail: "What the school admin can open" },
];

/** Pages that can never be switched off, because every role needs them. */
export const ALWAYS_ON_PAGES = ["overview"];

/** Older "module" names, and the pages each one used to control. */
const LEGACY_MODULES: Record<string, string[]> = {
  messages: ["messages"],
  meetings: ["meetings"],
  resources: ["resources"],
  exams: ["exams"],
  campus: ["campus", "library", "transport"],
  remarks: ["remarks"],
};

/** "Teacher" + "homework" -> "Teacher:homework". */
export function featureKey(role: Role, pageId: string): string {
  return `${role}:${pageId}`;
}

/** Turns the saved `off` list into a set of "Role:pageId" keys, converting older module names. */
export function switchedOffFeatures(off: string[] | undefined): Set<string> {
  const keys = new Set<string>();
  for (const entry of off ?? []) {
    if (entry.includes(":")) {
      keys.add(entry);
      continue;
    }
    for (const pageId of LEGACY_MODULES[entry] ?? []) {
      for (const { role } of FEATURE_ROLES) keys.add(featureKey(role, pageId));
    }
  }
  return keys;
}
