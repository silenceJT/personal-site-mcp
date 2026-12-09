// Pure, read-only tool functions. The MCP route and llms.txt call these; the tests call them directly.
// Nothing here writes, fetches or reads the environment.
import { profile, type Profile, type Work } from "@/content/profile";

/** MCP requests larger than this are refused with 413 before they reach the server. */
export const MAX_BODY_BYTES = 16 * 1024;

/** Longest slug accepted. Anything longer is rejected before lookup. */
export const MAX_SLUG_LENGTH = 64;
const SLUG_PATTERN = /^[a-z0-9-]+$/;

/** Slugs get_work accepts, taken from profile.ts. */
export function allowedSlugs(p: Profile = profile): [string, ...string[]] {
  const slugs = p.work.map((w) => w.slug);
  if (slugs.length === 0) throw new Error("profile.work needs at least one item.");
  for (const s of slugs) {
    if (s.length > MAX_SLUG_LENGTH || !SLUG_PATTERN.test(s)) throw new Error(`Invalid slug in profile.ts: "${s}"`);
  }
  if (new Set(slugs).size !== slugs.length) throw new Error("Duplicate slug in profile.ts.");
  return slugs as [string, ...string[]];
}

/** Returns the slug if it is on the allow-list, otherwise null. Never echoes the input. */
export function validSlug(raw: unknown, p: Profile = profile): string | null {
  if (typeof raw !== "string" || raw.length > MAX_SLUG_LENGTH) return null;
  const s = raw.trim().toLowerCase();
  if (!SLUG_PATTERN.test(s)) return null;
  return allowedSlugs(p).includes(s) ? s : null;
}

export function getProfile(p: Profile = profile) {
  return {
    name: p.name,
    role: p.role,
    location: p.location,
    summary: p.summary,
    highlights: p.highlights,
    experience: p.experience,
    principles: p.principles,
    links: p.links,
  };
}

export function listWork(p: Profile = profile) {
  return p.work.map((w) => ({ slug: w.slug, kind: w.kind, name: w.name, year: w.year, summary: w.summary }));
}

/** Full details for one item, or null if the slug is not on the allow-list. */
export function getWork(slug: unknown, p: Profile = profile): Omit<Work, "slug"> | null {
  const s = validSlug(slug, p);
  if (!s) return null;
  const w = p.work.find((x) => x.slug === s);
  if (!w) return null;
  const { slug: _omit, ...rest } = w;
  return rest;
}

/** Everything as one Markdown document. Used by get_everything and llms.txt. */
export function getEverything(p: Profile = profile): string {
  const lines: string[] = [];
  lines.push(`# ${p.name}`, "", `${p.role}. ${p.location}.`, "");
  lines.push("## Summary", "", p.summary, "");
  if (p.highlights.length) lines.push("## Highlights", "", ...p.highlights.map((h) => `- ${h}`), "");
  if (p.experience.length) lines.push("## Experience", "", ...p.experience.map((e) => `- ${e.when}: ${e.title}. ${e.detail}`), "");
  if (p.principles.length) lines.push("## How I work", "", ...p.principles.map((x) => `- ${x}`), "");
  lines.push("## Work", "");
  for (const w of p.work) {
    lines.push(`### ${w.name} (${w.kind}, ${w.year})`, "", w.description, "");
    if (w.highlights.length) lines.push(...w.highlights.map((h) => `- ${h}`), "");
    if (w.stack.length) lines.push(`Stack: ${w.stack.join(", ")}.`, "");
    if (w.links.length) lines.push(...w.links.map((l) => `- [${l.label}](${l.url})`), "");
  }
  lines.push("## Links", "", ...p.links.map((l) => `- [${l.label}](${l.url})`));
  return lines.join("\n");
}
