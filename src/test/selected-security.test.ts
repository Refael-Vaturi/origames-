/// <reference types="node" />
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const migration = readFileSync(
  "drizzle/migrations/0000_restrict_selected_profile_settings_storage_access.sql",
  "utf8",
);

function policy(name: string) {
  const start = migration.indexOf(`CREATE POLICY "${name}"`);
  expect(start).toBeGreaterThanOrEqual(0);
  return migration.slice(start, migration.indexOf(";", start));
}

describe("selected security access rules", () => {
  it("restricts private profiles to owners or admins, not public identities", () => {
    const sql = policy("Owners and admins can read profiles");
    expect(sql).toContain("FOR SELECT TO authenticated");
    expect(sql).toContain("USING (user_id = (select auth.uid()) OR (select public.is_admin()))");
    const view = migration.split("CREATE OR REPLACE VIEW")[1].split(";")[0];
    expect(view).toContain("security_invoker = false, security_barrier = true");
    expect(view).not.toMatch(/\b(email|money|hearts)\b/);
    expect(migration).toContain("RAISE EXCEPTION 'Profile privacy regression'");
  });

  it("allows only admins to read site settings", () => {
    expect(policy("Admins read site settings")).toContain(
      "FOR SELECT TO authenticated USING ((select public.is_admin()))",
    );
    expect(migration).toContain('DROP POLICY "public read site_settings"');
    expect(migration).toContain("RAISE EXCEPTION 'Settings privacy regression'");
  });

  it("restricts direct announcement file reads to owners or admins", () => {
    const sql = policy("Owners and admins read announcement images");
    expect(sql).toContain("FOR SELECT TO authenticated");
    expect(sql).toContain("bucket_id = 'announcements' AND (owner_id = (select auth.uid()::text) OR (select public.is_admin()))");
    expect(migration).toContain('DROP POLICY "Announcements images are public readable"');
    expect(migration).toContain("RAISE EXCEPTION 'Announcement storage privacy regression'");
  });
});