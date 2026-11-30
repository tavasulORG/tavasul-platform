/**
 * How the official bank accounts are written to a database that may already hold accounts.
 * Shared by the admin import (app/api/admin/seed), scripts/seedSupabase.ts and
 * scripts/applyOrgProfile.ts, so all of them follow the same rules. Nothing is read or written here.
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;

/** Made-up accounts that early versions of the site shipped with. Donors must never see them. */
const SAMPLE_IBANS: ReadonlySet<string> = new Set([
  "TR540020500001234567890101",
  "TR270020500001234567890102",
  "TR910020500001234567890103",
  "TR380020900009876543210101",
  "TR190020900009876543210102",
  "TR760021000004567890123401",
]);

function normIban(iban: unknown): string {
  return String(iban ?? "").replace(/\s/g, "").toUpperCase();
}

export function isSampleAccount(row: Row): boolean {
  return SAMPLE_IBANS.has(normIban(row.iban));
}

export interface BankAccountPlan {
  /**
   * Official accounts already in the table, found by IBAN. `row` has the official details and keeps
   * the existing id, visibility, and any SWIFT code, branch or colour filled in.
   */
  matched: { row: Row; previous: Row }[];
  /** Official accounts to add. `replaces` is the sample account whose id is reused, if any. */
  added: { row: Row; replaces: Row | null }[];
  /** Other sample accounts that are still visible and must be hidden. */
  samplesToHide: Row[];
  /** Visible accounts that are neither official nor samples; they are never changed. */
  others: Row[];
}

/** Only a sample account is ever replaced; a real account always keeps its row. */
export function planBankAccounts(existing: Row[], official: Row[]): BankAccountPlan {
  const plan: BankAccountPlan = { matched: [], added: [], samplesToHide: [], others: [] };
  const claimed = new Set<string>();
  const unmatched: Row[] = [];

  // Every IBAN match comes first, so no row that holds an official account can be replaced below.
  for (const wanted of official) {
    const previous = existing.find((r) => !claimed.has(r.id) && normIban(r.iban) === normIban(wanted.iban));
    if (!previous) {
      unmatched.push(wanted);
      continue;
    }
    claimed.add(previous.id);
    plan.matched.push({
      previous,
      row: {
        ...wanted,
        id: previous.id,
        swift_code: previous.swift_code || wanted.swift_code,
        branch_name: previous.branch_name || wanted.branch_name,
        icon_color: previous.icon_color || wanted.icon_color,
        is_active: previous.is_active !== false,
      },
    });
  }

  const taken = new Set<string>(existing.map((r) => r.id));
  for (const wanted of unmatched) {
    const replaces = existing.find((r) => r.id === wanted.id && !claimed.has(r.id) && isSampleAccount(r)) ?? null;
    let id: string = wanted.id;
    if (!replaces) {
      for (let n = 2; taken.has(id) || claimed.has(id); n++) id = `${wanted.id}-${n}`;
    }
    claimed.add(id);
    plan.added.push({ row: { ...wanted, id }, replaces });
  }

  for (const row of existing) {
    if (claimed.has(row.id) || row.is_active === false) continue;
    (isSampleAccount(row) ? plan.samplesToHide : plan.others).push(row);
  }
  return plan;
}
