"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Users } from "lucide-react";
import clsx from "clsx";
import type { Project } from "@/types";
import { useLanguage } from "@/context/LanguageContext";
import { useDonation } from "@/context/DonationContext";
import { useContent } from "@/context/ContentContext";
import { fundingOf, isFundingVisible } from "@/lib/funding";
import { EASE, numberFormat, percentText, viewportOnce } from "./shared";

interface FundingMeterProps {
  project: Pick<Project, "id" | "goalAmount" | "raisedAmount" | "donorsCount">;
  /** "dark" is for text laid over a photo. */
  tone?: "light" | "dark";
  className?: string;
}

const TONE = {
  light: { label: "text-slate-500", value: "text-slate-900", track: "bg-slate-100", fill: "bg-primary-500", accent: "text-primary-700" },
  dark: { label: "text-slate-300", value: "text-white", track: "bg-white/25", fill: "bg-primary-400", accent: "text-primary-200" },
} as const;

type ToneClasses = (typeof TONE)[keyof typeof TONE];

function Figure({ label, value, tone, end }: { label: string; value: string; tone: ToneClasses; end?: boolean }) {
  return (
    <div className={clsx("min-w-0", end ? "text-end" : "text-start")}>
      <span className={clsx("block text-[11px] leading-tight", tone.label)}>{label}</span>
      <span className={clsx("block font-latin text-sm font-bold leading-snug", tone.value)}>
        <bdi dir="ltr">{value}</bdi>
      </span>
    </div>
  );
}

/**
 * The project's own funding window: what was paid, what is left, how many people gave, and a thin
 * bar that fills from the start side once, when it first scrolls into view. The figures follow the
 * currency the visitor picked in the header. It renders nothing while the association has the
 * funding figures switched off (site settings, or this project hidden on its own).
 */
export function FundingMeter({ project, tone = "light", className }: FundingMeterProps) {
  const { language, t } = useLanguage();
  const { formatAmount } = useDonation();
  const { settings } = useContent();
  if (!isFundingVisible(settings, project.id)) return null;

  const funding = fundingOf(project.goalAmount, project.raisedAmount);
  const c = TONE[tone];
  // A tiny but non-zero amount still draws a visible dot, as on the reference.
  const fill = funding.raised > 0 ? Math.max(funding.percent, 2) : 0;
  const percent = funding.raised > 0 && funding.percent === 0 ? "<1" : String(funding.percent);

  return (
    <div className={clsx("space-y-2", className)}>
      <div className="flex items-end justify-between gap-3">
        <Figure label={t("fundingPaid")} value={formatAmount(funding.raised)} tone={c} />
        {funding.hasGoal &&
          (funding.funded ? (
            <span className={clsx("inline-flex items-center gap-1 text-xs font-bold", c.accent)}>
              <CheckCircle2 className="w-4 h-4" />
              {t("fundingComplete")}
            </span>
          ) : (
            <Figure label={t("fundingRemaining")} value={formatAmount(funding.remaining)} tone={c} end />
          ))}
      </div>

      {funding.hasGoal && (
        <div className="flex items-center gap-2.5">
          <div
            role="progressbar"
            aria-label={t("projectsRingFunding")}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={funding.percent}
            className={clsx("h-2 flex-1 overflow-hidden rounded-full", c.track)}
          >
            <motion.span
              className={clsx("block h-full rounded-full", c.fill)}
              initial={{ width: 0 }}
              whileInView={{ width: `${fill}%` }}
              viewport={viewportOnce}
              transition={{ duration: 0.7, ease: EASE }}
            />
          </div>
          <bdi dir="ltr" className={clsx("min-w-[2.25rem] shrink-0 text-end font-latin text-[11px] font-bold tabular-nums", c.accent)}>
            {percentText(percent, language)}
          </bdi>
        </div>
      )}

      <div className={clsx("flex items-center gap-1.5 text-[11px]", c.label)}>
        <Users className="w-3.5 h-3.5" />
        <bdi dir="ltr" className={clsx("font-latin font-bold", c.value)}>
          {numberFormat.format(project.donorsCount)}
        </bdi>
        <span>{t("donors")}</span>
      </div>
    </div>
  );
}
