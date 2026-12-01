/**
 * Brings a database that is already filled in line with the association's organizational
 * profile (English PDF): About-page sections, partners, contact details, sector names, bank
 * accounts and the "Tavasul" spelling. Everything else edited in the admin panel (projects,
 * regions, board, reports, phone, saved map and social links) stays as it is.
 *
 * Admin edits ARE replaced in the About sections listed in organizationInfo() (partners included),
 * the texts listed in SET_KEYS (aboutWhoHeritage and aboutStoryStep1Desc among them), the sector
 * titles in SECTOR_TITLE_LANGS, the details of the official bank accounts (not their visibility,
 * SWIFT code, branch or colour), the contact email, and a map address that is not a link. Back up
 * the database and read the preview first, and do not save in the admin while it runs.
 *
 * Dry run by default: prints what would change and writes nothing.
 *   npx tsx scripts/applyOrgProfile.ts                          # preview
 *   npx tsx scripts/applyOrgProfile.ts --apply                  # write
 *   npx tsx scripts/applyOrgProfile.ts --apply --fill-socials   # also fill empty social links
 *
 * Needs SUPABASE_SERVICE_ROLE_KEY, read from the environment or from .env.local.
 */
import { createClient } from "@supabase/supabase-js";
import { translations } from "../data/translations";
import { aboutData } from "../data/about";
import { sectorsData } from "../data/sectors";
import { bankAccountsData } from "../data/bankAccounts";
import { defaultSiteSettings } from "../data/siteSettings";
import { planBankAccounts } from "../lib/bankAccountPlan";
import { aboutToRows, bankAccountToRow } from "../lib/contentMappers";

type Lang = "ar" | "tr" | "en";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;

try {
  process.loadEnvFile(".env.local");
} catch {
  // No .env.local: rely on the environment.
}

const APPLY = process.argv.includes("--apply");
/** An empty link hides its icon, possibly on purpose, so empty links are filled only on request. */
const FILL_SOCIALS = process.argv.includes("--fill-socials");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://auxdpgqqlcrpmdzjgnky.supabase.co";
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!serviceRoleKey) {
  console.error("SUPABASE_SERVICE_ROLE_KEY is not set (add it to .env.local; see README.md).");
  process.exit(1);
}
const db = createClient(url, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } });

/** JSON with sorted object keys: Postgres (jsonb) returns keys in its own order. */
function canonical(value: unknown): string {
  return (
    JSON.stringify(value, (_key, v) =>
      v && typeof v === "object" && !Array.isArray(v)
        ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
        : v
    ) ?? "(none)"
  );
}
const same = (a: unknown, b: unknown) => canonical(a) === canonical(b);

/** Prints every value that differs, so the preview shows which admin edits would be replaced. */
function printChanges(before: unknown, after: unknown, path: string) {
  if (same(before, after)) return;
  if (before && after && typeof before === "object" && typeof after === "object" && Array.isArray(before) === Array.isArray(after)) {
    const a = before as Row;
    const b = after as Row;
    for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) printChanges(a[key], b[key], `${path}.${key}`);
    return;
  }
  console.log(`    ${path}\n      - ${canonical(before)}\n      + ${canonical(after)}`);
}

async function must<T>(query: PromiseLike<{ data: T; error: { message: string } | null }>, what: string): Promise<T> {
  const { data, error } = await query;
  if (error) throw new Error(`${what}: ${error.message}`);
  return data;
}

function heading(title: string) {
  console.log(`\n== ${title}`);
}

/* 1. About page sections (organization_info). "general" and "governance" are not in the profile. */

async function organizationInfo() {
  heading("About page (organization_info)");
  const keys = ["our_story", "who_we_are", "vision", "mission", "goals", "values", "target_groups", "why_partner", "theory_of_change", "partners"];
  const wanted = aboutToRows(aboutData).filter((row) => keys.includes(row.key));
  const existing = await must(db.from("organization_info").select("key,data"), "read organization_info");
  const byKey = new Map((existing ?? []).map((row: Row) => [row.key, row.data]));

  const changed = wanted.filter((row) => !same(byKey.get(row.key), row.data));
  for (const row of wanted) {
    const state = !byKey.has(row.key) ? "new" : changed.includes(row) ? "updated" : "unchanged";
    console.log(`  ${row.key}: ${state}`);
    if (state === "updated") printChanges(byKey.get(row.key), row.data, row.key);
  }
  if (APPLY && changed.length > 0) {
    await must(db.from("organization_info").upsert(changed, { onConflict: "key" }), "write organization_info");
  }
}

/* 2. Site texts (translations "main"): set the keys the profile changed, and rename Tawasul -> Tavasul
      inside every other text so wording edited in the admin is kept. */

const NEW_KEYS = ["aboutWhyPartnerTitle", "aboutWhyPartnerSubtitle", "aboutChangeTitle", "aboutChangeSubtitle"];
const SET_KEYS: Record<Lang, string[]> = {
  ar: ["address", "email", ...NEW_KEYS],
  tr: ["address", "email", "aboutWhoHeritage", "aboutStoryStep1Desc", "aboutValuesTitle", ...NEW_KEYS],
  en: ["address", "email", "aboutWhoHeritage", "aboutStoryStep1Desc", "aboutGoalsTitle", "aboutGoalsSubtitle", "aboutValuesTitle", ...NEW_KEYS],
};

function renameBrand(text: string) {
  return text
    .replace(/Tawasul Relief & Development Association/g, "Tavasul Relief and Development Association")
    .replace(/Tawassul Foundation for Human Development/g, "Al-Twasul for Human Development")
    .replace(/Al-Tawasul İnsani Kalkınma Vakfı/g, "Al-Twasul for Human Development")
    .replace(/Al-Tawasul/g, "Al-Twasul")
    .replace(/(?<![A-Za-z])Tawasul/g, "Tavasul")
    .replace(/info@tawasul-tr\.org/g, "info@tavasul.org");
}

async function siteTexts() {
  heading("Site texts (translations)");
  const row = (await must(db.from("translations").select("id,ar,tr,en").eq("id", "main").maybeSingle(), "read translations")) as Row | null;
  if (!row) {
    console.log("  no saved texts: the site already uses data/translations.ts");
    return;
  }

  const patch: Row = { id: "main" };
  for (const lang of ["ar", "tr", "en"] as Lang[]) {
    const source = translations[lang] as Record<string, string>;
    const next: Record<string, string> = { ...(row[lang] ?? {}) };
    const touched: string[] = [];
    for (const key of SET_KEYS[lang]) {
      if (next[key] !== source[key]) {
        next[key] = source[key];
        touched.push(key);
      }
    }
    for (const [key, value] of Object.entries(next)) {
      if (typeof value !== "string" || SET_KEYS[lang].includes(key)) continue;
      const renamed = renameBrand(value);
      if (renamed !== value) {
        next[key] = renamed;
        touched.push(key);
      }
    }
    console.log(`  ${lang}: ${touched.length ? touched.join(", ") : "unchanged"}`);
    patch[lang] = next;
  }
  if (APPLY) await must(db.from("translations").upsert(patch, { onConflict: "id" }), "write translations");
}

/* 3. Sector names, only in the languages the profile changed. */

const SECTOR_TITLE_LANGS: Record<string, Lang[]> = {
  "child-women": ["tr", "en"],
  wash: ["en"],
  shelter: ["ar", "tr", "en"],
};

async function sectorNames() {
  heading("Sector names (sectors)");
  for (const [slug, langs] of Object.entries(SECTOR_TITLE_LANGS)) {
    const source = sectorsData.find((s) => s.slug === slug);
    const row = (await must(db.from("sectors").select("id,title").eq("slug", slug).maybeSingle(), `read sector ${slug}`)) as Row | null;
    if (!source || !row) {
      console.log(`  ${slug}: not in the database, skipped`);
      continue;
    }
    const title = { ...(row.title ?? {}) };
    const touched = langs.filter((lang) => title[lang] !== source.title[lang]);
    touched.forEach((lang) => (title[lang] = source.title[lang]));
    console.log(`  ${slug}: ${touched.length ? touched.map((l) => `${l} -> "${source.title[l]}"`).join(", ") : "unchanged"}`);
    if (APPLY && touched.length) await must(db.from("sectors").update({ title }).eq("id", row.id), `write sector ${slug}`);
  }
}

/* 4. Bank accounts: the six official accounts; the sample accounts shipped with the site are hidden. */

async function bankAccounts() {
  heading("Bank accounts (bank_accounts)");
  const existing = ((await must(db.from("bank_accounts").select("*"), "read bank_accounts")) ?? []) as Row[];
  // The rules (what is kept, replaced or hidden) are in lib/bankAccountPlan.ts.
  const plan = planBankAccounts(existing, bankAccountsData.map((account, i) => bankAccountToRow(account, i + 1)));
  const writes: Row[] = [];

  for (const { row, previous } of plan.matched) {
    const differs = Object.keys(row).some((key) => !same(previous[key] ?? "", row[key] ?? ""));
    const hidden = row.is_active ? "" : ", hidden in the admin and stays hidden";
    console.log(`  ${row.currency} ${row.iban}: ${differs ? "updated" : "unchanged"} (row ${row.id}${hidden})`);
    if (!differs) continue;
    for (const key of Object.keys(row)) printChanges(previous[key] ?? "", row[key] ?? "", key);
    writes.push(row);
  }
  for (const { row, replaces } of plan.added) {
    const note = replaces ? `replaces sample row ${row.id} (${replaces.bank_name} ${replaces.iban})` : `new (row ${row.id})`;
    console.log(`  ${row.currency} ${row.iban}: ${note}`);
    writes.push(row);
  }
  for (const row of plan.samplesToHide) console.log(`  hide sample account ${row.id} (${row.bank_name} ${row.currency} ${row.iban})`);
  for (const row of plan.others) console.log(`  left as is (not in the profile): ${row.id} (${row.bank_name} ${row.currency} ${row.iban})`);

  if (APPLY) {
    if (writes.length) await must(db.from("bank_accounts").upsert(writes, { onConflict: "id" }), "write bank_accounts");
    for (const row of plan.samplesToHide) {
      await must(db.from("bank_accounts").update({ is_active: false }).eq("id", row.id), `hide ${row.id}`);
    }
  }
}

/* 5. Contact settings: email; the map link unless one is already saved; empty social links only
      with --fill-socials. */

async function contactSettings() {
  heading("Contact settings (site_settings general)");
  const row = (await must(db.from("site_settings").select("key,data").eq("key", "general").maybeSingle(), "read site_settings")) as Row | null;
  if (!row) {
    console.log("  no saved settings: the site already uses data/siteSettings.ts");
    return;
  }
  const data: Row = { ...(row.data ?? {}) };
  const socials: Row = { ...(data.socials ?? {}) };
  const touched: string[] = [];
  for (const key of ["email", "mapsQuery"] as const) {
    // A Google Maps link pasted in the admin is kept; only an old text address is replaced.
    if (key === "mapsQuery" && /^https?:\/\//i.test(String(data[key] ?? "").trim())) {
      console.log(`  mapsQuery kept: ${data[key]}`);
      continue;
    }
    if (data[key] !== defaultSiteSettings[key]) {
      data[key] = defaultSiteSettings[key];
      touched.push(`${key} -> ${defaultSiteSettings[key]}`);
    }
  }
  for (const key of Object.keys(defaultSiteSettings.socials) as (keyof typeof defaultSiteSettings.socials)[]) {
    const link = defaultSiteSettings.socials[key];
    if (!link) continue;
    if (String(socials[key] ?? "").trim()) {
      console.log(`  socials.${key} kept: ${socials[key]}`);
    } else if (socials[key] === undefined) {
      console.log(`  socials.${key} not saved: the site already uses ${link}`);
    } else if (FILL_SOCIALS) {
      socials[key] = link;
      touched.push(`socials.${key} -> ${link}`);
    } else {
      console.log(`  socials.${key} is empty, so its icon is hidden; --fill-socials would set ${link}`);
    }
  }
  data.socials = socials;
  console.log(`  ${touched.length ? touched.join("\n  ") : "unchanged"}`);
  if (APPLY && touched.length) await must(db.from("site_settings").update({ data }).eq("key", "general"), "write site_settings");
}

async function main() {
  console.log(APPLY ? "Applying the organizational profile to the database..." : "Dry run: nothing is written. Add --apply to write.");
  await organizationInfo();
  await siteTexts();
  await sectorNames();
  await bankAccounts();
  await contactSettings();
  console.log(APPLY ? "\nDone. Reload the site to see the changes." : "\nDry run finished.");
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
