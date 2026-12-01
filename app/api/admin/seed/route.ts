import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { AdminError, SCHEMA_MISSING_MESSAGE, errorResponse, isMissingTable, logAudit, requireAdmin } from "@/lib/adminAuth";
import { planBankAccounts } from "@/lib/bankAccountPlan";
import { aboutToRows, bankAccountToRow, projectToRow, regionToRow, sectorToRow } from "@/lib/contentMappers";
import { translations } from "@/data/translations";
import { aboutData } from "@/data/about";
import { sectorsData } from "@/data/sectors";
import { regionsData } from "@/data/regions";
import { initialProjects } from "@/data/projects";
import { bankAccountsData } from "@/data/bankAccounts";
import { defaultSiteSettings } from "@/data/siteSettings";
import { defaultHomeContent } from "@/data/homeContent";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;

interface SeedTable {
  table: string;
  pk: string;
  rows: Row[];
}

function seedTables(): SeedTable[] {
  return [
    { table: "translations", pk: "id", rows: [{ id: "main", ar: translations.ar, tr: translations.tr, en: translations.en }] },
    { table: "organization_info", pk: "key", rows: aboutToRows(aboutData) },
    { table: "sectors", pk: "id", rows: sectorsData.map((s, i) => sectorToRow(s, i + 1)) },
    { table: "regions", pk: "id", rows: regionsData.map((r, i) => regionToRow(r, i + 1)) },
    { table: "projects", pk: "id", rows: initialProjects.map((p, i) => projectToRow({ ...p, sortOrder: i + 1 })) },
    { table: "bank_accounts", pk: "id", rows: bankAccountsData.map((b, i) => bankAccountToRow(b, i + 1)) },
    {
      table: "site_settings",
      pk: "key",
      rows: [
        { key: "general", data: defaultSiteSettings },
        { key: "home", data: defaultHomeContent },
      ],
    },
  ];
}

function check(table: string, error: { message: string; code?: string } | null) {
  if (!error) return;
  if (isMissingTable(error)) throw new AdminError(503, SCHEMA_MISSING_MESSAGE);
  throw new AdminError(500, `${table}: ${error.message}`);
}

/** Adds the official accounts and hides the sample ones; a real account is never replaced (see lib/bankAccountPlan.ts). */
async function seedBankAccounts(official: Row[], overwrite: boolean) {
  const table = "bank_accounts";
  const { data, error } = await supabaseAdmin.from(table).select("*");
  check(table, error);

  const plan = planBankAccounts((data ?? []) as Row[], official);
  const rows = [...plan.added, ...(overwrite ? plan.matched : [])].map((entry) => entry.row);
  if (rows.length > 0) {
    const { error: writeError } = await supabaseAdmin.from(table).upsert(rows, { onConflict: "id" });
    check(table, writeError);
  }
  if (plan.samplesToHide.length > 0) {
    const { error: hideError } = await supabaseAdmin
      .from(table)
      .update({ is_active: false })
      .in("id", plan.samplesToHide.map((row) => row.id));
    check(table, hideError);
  }
  return { written: rows.length, skipped: official.length - rows.length };
}

/**
 * POST { overwrite?: boolean } -> fills the tables from the data/*.ts defaults.
 * Without overwrite, rows that already exist are left untouched, except sample bank accounts,
 * which are always replaced or hidden.
 */
export async function POST(request: Request) {
  try {
    const actor = await requireAdmin(request, "admin");
    const body = (await request.json().catch(() => ({}))) as { overwrite?: unknown };
    const overwrite = body.overwrite === true;

    const result: Record<string, { written: number; skipped: number }> = {};

    for (const seed of seedTables()) {
      if (seed.table === "bank_accounts") {
        result[seed.table] = await seedBankAccounts(seed.rows, overwrite);
        continue;
      }
      let rows = seed.rows;
      if (!overwrite) {
        const { data, error } = await supabaseAdmin.from(seed.table).select(seed.pk);
        check(seed.table, error);
        const existing = new Set((data ?? []).map((r: Row) => String(r[seed.pk])));
        rows = rows.filter((r) => !existing.has(String(r[seed.pk])));
      }
      if (rows.length > 0) {
        const { error } = await supabaseAdmin.from(seed.table).upsert(rows, { onConflict: seed.pk });
        check(seed.table, error);
      }
      result[seed.table] = { written: rows.length, skipped: seed.rows.length - rows.length };
    }

    await logAudit(actor, {
      action: "seed",
      table: "*",
      summary: overwrite ? "استيراد المحتوى الافتراضي مع الاستبدال" : "استيراد المحتوى الافتراضي (السجلات الجديدة فقط)",
    });

    return Response.json({ data: result });
  } catch (err) {
    return errorResponse(err);
  }
}
