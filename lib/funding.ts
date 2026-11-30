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
 * Whether visitors may see a project's funding figures (raised, remaining, donors, progress).
 * The association has no fundraising permit yet, so the master switch in the site settings is
 * off by default; a project can also be hidden on its own while the switch is on.
 */
export function isFundingVisible(
  settings: { showFunding?: boolean; fundingHiddenProjects?: string[] },
  projectId?: string
): boolean {
  if (!settings.showFunding) return false;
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
