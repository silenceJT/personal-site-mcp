import { describe, expect, it } from "vitest";
import { profile, type Profile } from "@/content/profile";
import { allowedSlugs, getEverything, getProfile, getWork, listWork, MAX_SLUG_LENGTH, validSlug } from "./tools";

describe("validSlug", () => {
  it("accepts every slug in profile.ts", () => {
    for (const w of profile.work) expect(validSlug(w.slug)).toBe(w.slug);
  });

  it("normalises case and surrounding whitespace", () => {
    expect(validSlug("  TRAILMARK ")).toBe("trailmark");
  });

  it.each([
    ["unknown slug", "not-a-real-slug"],
    ["path traversal", "../etc/passwd"],
    ["prototype key", "__proto__"],
    ["inherited key", "constructor"],
    ["empty string", ""],
    ["spaces inside", "trail mark"],
    ["html", "<script>"],
    ["over the length cap", "a".repeat(MAX_SLUG_LENGTH + 1)],
    ["huge input", "trailmark".repeat(10_000)],
  ])("rejects %s", (_, input) => {
    expect(validSlug(input)).toBeNull();
  });

  it.each([undefined, null, 42, {}, ["trailmark"]])("rejects non-string %j", (input) => {
    expect(validSlug(input)).toBeNull();
  });
});

describe("allowedSlugs", () => {
  const base: Profile = { ...profile };

  it("returns the slugs from profile.ts in order", () => {
    expect(allowedSlugs()).toEqual(profile.work.map((w) => w.slug));
  });

  it("refuses an empty work list", () => {
    expect(() => allowedSlugs({ ...base, work: [] })).toThrow();
  });

  it("refuses duplicate slugs", () => {
    expect(() => allowedSlugs({ ...base, work: [profile.work[0], profile.work[0]] })).toThrow(/Duplicate/);
  });

  it("refuses a malformed slug", () => {
    expect(() => allowedSlugs({ ...base, work: [{ ...profile.work[0], slug: "Bad Slug" }] })).toThrow(/Invalid slug/);
  });
});

describe("tools", () => {
  it("get_profile returns public fields only", () => {
    const p = getProfile();
    expect(p.name).toBe(profile.name);
    expect(Object.keys(p).sort()).toEqual(
      ["experience", "highlights", "links", "location", "name", "principles", "role", "summary"].sort(),
    );
  });

  it("list_work returns one row per item with a slug", () => {
    const rows = listWork();
    expect(rows).toHaveLength(profile.work.length);
    for (const r of rows) expect(validSlug(r.slug)).toBe(r.slug);
  });

  it("get_work returns details for a valid slug", () => {
    const w = getWork("lintel");
    expect(w?.name).toBe("Lintel");
    expect(w?.stack).toContain("Go");
  });

  it("get_work returns null for anything off the allow-list", () => {
    expect(getWork("nope")).toBeNull();
    expect(getWork("__proto__")).toBeNull();
    expect(getWork(undefined)).toBeNull();
  });

  it("get_everything includes every item and link", () => {
    const md = getEverything();
    expect(md.startsWith(`# ${profile.name}`)).toBe(true);
    for (const w of profile.work) expect(md).toContain(w.name);
    for (const l of profile.links) expect(md).toContain(l.url);
  });
});
