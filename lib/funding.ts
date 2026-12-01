/**
 * Funding figures of a project, shared by the public cards and the admin panel so both
 * always agree. Amounts are USD. The remaining amount never goes below zero and the
 * percentage is clamped to 100, so an over-funded record still renders as a full bar.
 */
export interface Funding {
  goal: number;
  /** Collected so far ("paid" on the cards). */
  raised: number;
  /** Goal minus collected, never negative. */
  remaining: number;
  /** 0..100, rounded. */
  percent: number;
  /** A goal is set and fully collected. */
  funded: boolean;
  /** A goal above zero exists; without one there is nothing to measure against. */
  hasGoal: boolean;
}

/**
 * Whether the site may ask for donations at all: donate buttons, the donation drawer, bank
 * accounts, the currency picker and the /donate and /bank-accounts pages. The association has
 * no fundraising permit yet, so this is off unless the admin turned it on in the site settings.
 */
export function isDonationsEnabled(settings: { donationsEnabled?: boolean }): boolean {
  return settings.donationsEnabled === true;
}

/**
 * Whether visitors may see a project's funding figures (raised, remaining, donors, progress).
 * They are hidden while donations are off; with donations on, the funding switch in the site
 * settings decides (off by default), and a project can also be hidden on its own.
 */
export function isFundingVisible(
  settings: { donationsEnabled?: boolean; showFunding?: boolean; fundingHiddenProjects?: string[] },
  projectId?: string
): boolean {
  if (!isDonationsEnabled(settings) || !settings.showFunding) return false;
  return !(projectId && settings.fundingHiddenProjects?.includes(projectId));
}

export function fundingOf(goal: number | null | undefined, raised: number | null | undefined): Funding {
  const g = Math.max(0, Number(goal) || 0);
  const r = Math.max(0, Number(raised) || 0);
  const hasGoal = g > 0;
  return {
    goal: g,
    raised: r,
    remaining: hasGoal ? Math.max(0, g - r) : 0,
    percent: hasGoal ? Math.min(100, Math.round((r / g) * 100)) : 0,
    funded: hasGoal && r >= g,
    hasGoal,
  };
}
