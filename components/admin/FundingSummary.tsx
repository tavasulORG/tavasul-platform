"use client";

import type { ReactNode } from "react";
import { AlertTriangle, Info } from "lucide-react";
import { fundingOf } from "@/lib/funding";
import { cn, fmtMoney } from "./ui";

/** Why the funding numbers cannot be saved, or null when they can. Shared by the editor and the quick dialog. */
export function fundingProblem(goal: number, raised: number, donors: number): string | null {
  if (!(goal > 0)) return "المبلغ المستهدف يجب أن يكون أكبر من صفر";
  if (raised < 0 || donors < 0) return "الأرقام لا يمكن أن تكون سالبة";
  if (raised > goal) return "المبلغ المدفوع أكبر من المبلغ المستهدف. ارفع المستهدف أو عدّل المدفوع.";
  if (!Number.isInteger(donors)) return "عدد المتبرعين يجب أن يكون رقماً صحيحاً";
  return null;
}

function Figure({ label, children, accent }: { label: string; children: ReactNode; accent?: boolean }) {
  return (
    <div className="min-w-0">
      <div className="text-[11px] font-bold text-slate-500">{label}</div>
      <div className={cn("mt-0.5 truncate font-latin text-base font-black tabular-nums", accent ? "text-primary-700" : "text-slate-900")}>{children}</div>
    </div>
  );
}

/**
 * What visitors will see on the project card: paid, remaining and a bar, plus the goal.
 * Recomputed from the numbers it is given, so it follows the form while the client types.
 * `quiet` leaves the over-goal warning to the caller (the dialog shows its own error).
 */
export function FundingSummary({ goal, raised, className, quiet }: { goal: number; raised: number; className?: string; quiet?: boolean }) {
  const f = fundingOf(goal, raised);
  const over = !quiet && f.hasGoal && raised > goal;
  const fill = f.raised > 0 ? Math.max(f.percent, 2) : 0;

  return (
    <div className={cn("space-y-3 rounded-xl border border-slate-200 bg-white p-4", className)}>
      <div className="grid grid-cols-3 gap-3">
        <Figure label="مدفوع">
          <bdi dir="ltr">{fmtMoney(f.raised)}</bdi>
        </Figure>
        <Figure label="متبقي" accent>
          {f.hasGoal ? f.funded ? <span className="font-sans text-sm">اكتمل التمويل</span> : <bdi dir="ltr">{fmtMoney(f.remaining)}</bdi> : "—"}
        </Figure>
        <Figure label="المستهدف">
          <bdi dir="ltr">{fmtMoney(f.goal)}</bdi>
        </Figure>
      </div>

      <div
        role="progressbar"
        aria-label="نسبة التمويل"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={f.percent}
        className="h-2.5 overflow-hidden rounded-full bg-slate-100"
      >
        <div className="h-full rounded-full bg-primary-500 transition-[width] duration-200" style={{ width: `${f.hasGoal ? fill : 0}%` }} />
      </div>

      {over ? (
        <p className="flex items-center gap-1.5 text-xs font-bold text-amber-700">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          المدفوع أكبر من المستهدف. ارفع المستهدف أو عدّل المدفوع قبل الحفظ.
        </p>
      ) : !f.hasGoal ? (
        <p className="flex items-center gap-1.5 text-xs text-slate-500">
          <Info className="h-3.5 w-3.5 shrink-0" />
          لم يُحدَّد مبلغ مستهدف، لذلك لن يظهر «المتبقي» وشريط التقدم للزوار.
        </p>
      ) : (
        <p className="text-xs text-slate-500">
          <bdi dir="ltr" className="font-latin font-bold text-primary-700">
            {f.percent}%
          </bdi>{" "}
          من المبلغ المستهدف تم تحصيله.
        </p>
      )}
    </div>
  );
}
