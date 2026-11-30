/**
 * Brings a database that is already filled in line with the association's organizational
 * profile (English PDF): About-page sections, partners, contact details, sector names, bank
 * accounts and the "Tavasul" spelling. Only those fields are touched; everything else edited
 * in the admin panel (projects, regions, board, reports, phone, other texts) stays as it is.
 *
 * Dry run by default: prints what would change and writes nothing.
 *   npx tsx scripts/applyOrgProfile.ts           # preview
 *   npx tsx scripts/applyOrgProfile.ts --apply   # write
 *
 * Needs SUPABASE_SERVICE_ROLE_KEY, read from the environment or from .env.local.
 */
import { createClient } from "@supabase/supabase-js";
import { translations } from "../data/translations";
import { aboutData } from "../data/about";
import { sectorsData } from "../data/sectors";
import { bankAccountsData } from "../data/bankAccounts";
import { defaultSiteSettings } from "../data/siteSettings";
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
const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://auxdpgqqlcrpmdzjgnky.supabase.co";
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!serviceRoleKey) {
  console.error("SUPABASE_SERVICE_ROLE_KEY is not set (add it to .env.local; see README.md).");
  process.exit(1);
}
const db = createClient(url, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } });

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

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

const SAMPLE_IBANS = [
  "TR540020500001234567890101",
  "TR270020500001234567890102",
  "TR910020500001234567890103",
  "TR380020900009876543210101",
  "TR190020900009876543210102",
  "TR760021000004567890123401",
];
const normIban = (iban: unknown) => String(iban ?? "").replace(/\s/g, "").toUpperCase();

async function bankAccounts() {
  heading("Bank accounts (bank_accounts)");
  const existing = ((await must(db.from("bank_accounts").select("*"), "read bank_accounts")) ?? []) as Row[];
  const writes: Row[] = [];
  const claimed = new Set<string>();
  const wantedRows = bankAccountsData.map((account, i) => bankAccountToRow(account, i + 1));

  // Pass 1: accounts already entered with the same IBAN keep their row, and any SWIFT / branch filled in.
  const matched = new Map<number, Row>();
  wantedRows.forEach((wanted, i) => {
    const row = existing.find((r) => !claimed.has(r.id) && normIban(r.iban) === normIban(wanted.iban));
    if (!row) return;
    claimed.add(row.id);
    matched.set(i, row);
    const merged: Row = {
      ...wanted,
      id: row.id,
      swift_code: row.swift_code || wanted.swift_code,
      branch_name: row.branch_name || wanted.branch_name,
      icon_color: row.icon_color || wanted.icon_color,
    };
    const keys = ["bank_name", "account_holder", "currency", "iban", "sort_order", "is_active"];
    const differs = keys.some((k) => !same(row[k], merged[k]));
    console.log(`  ${wanted.currency} ${wanted.iban}: ${differs ? "updated" : "unchanged"} (row ${row.id})`);
    if (differs) writes.push(merged);
  });

  // Pass 2: the rest take their own id. A row already using that id is replaced only when it is a
  // sample account; a real account keeps its row and the official one gets an unused id.
  wantedRows.forEach((wanted, i) => {
    if (matched.has(i)) return;
    const baseId = wanted.id as string;
    const isFree = (candidate: string) => !claimed.has(candidate) && !existing.some((r) => r.id === candidate);
    const previous = existing.find(
      (r) => r.id === baseId && !claimed.has(r.id) && SAMPLE_IBANS.includes(normIban(r.iban))
    );
    let id = baseId;
    if (!previous) {
      for (let n = 2; !isFree(id); n++) id = `${baseId}-${n}`;
    }
    claimed.add(id);
    if (previous) {
      console.log(`  ${wanted.currency} ${wanted.iban}: replaces sample row ${id} (${previous.bank_name} ${previous.iban})`);
    } else {
      console.log(`  ${wanted.currency} ${wanted.iban}: new (row ${id})`);
    }
    writes.push({ ...wanted, id });
  });

  const hide: Row[] = [];
  for (const row of existing) {
    if (claimed.has(row.id) || row.is_active === false) continue;
    if (SAMPLE_IBANS.includes(normIban(row.iban))) {
      console.log(`  hide sample account ${row.id} (${row.bank_name} ${row.currency} ${row.iban})`);
      hide.push(row);
    } else {
      console.log(`  left as is (not in the profile): ${row.id} (${row.bank_name} ${row.currency} ${row.iban})`);
    }
  }

  if (APPLY) {
    if (writes.length) await must(db.from("bank_accounts").upsert(writes, { onConflict: "id" }), "write bank_accounts");
    for (const row of hide) {
      await must(db.from("bank_accounts").update({ is_active: false }).eq("id", row.id), `hide ${row.id}`);
    }
  }
}

/* 5. Contact settings: email; the map link unless one is already saved; X / Instagram only when
      no link is saved yet. */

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
  for (const key of ["x", "instagram"] as const) {
    if (!String(socials[key] ?? "").trim()) {
      socials[key] = defaultSiteSettings.socials[key];
      touched.push(`socials.${key} -> ${defaultSiteSettings.socials[key]}`);
    } else {
      console.log(`  socials.${key} kept: ${socials[key]}`);
    }
  }
  console.log(`  socials.facebook: ${socials.facebook || `(empty: add the page link in the admin settings, e.g. ${defaultSiteSettings.socials.facebook})`}`);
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
