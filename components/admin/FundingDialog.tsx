"use client";

import { useEffect, useState } from "react";
import { Coins, Plus } from "lucide-react";
import type { Project } from "@/types";
import { adminApi } from "@/lib/adminClient";
import { fundingOf } from "@/lib/funding";
import { FundingSummary, fundingProblem } from "./FundingSummary";
import { useFundingVisibility } from "./useFundingVisibility";
import { Alert, Button, Field, Input, Modal, Switch, errorMessage, fmtMoney, useToast } from "./ui";

/** Number input value: an empty box counts as 0, like the schema form's number fields. */
function toNumber(raw: string): number {
  return raw === "" ? 0 : Number(raw);
}

interface DialogProps {
  project: Project;
  onClose: () => void;
  onSaved: () => void | Promise<void>;
}

/**
 * Edits only the funding numbers of one project (goal, paid, donors) so the client can
 * keep a campaign up to date without opening the full editor. "Add an amount" covers the
 * common case of money that arrived outside the site, such as a bank transfer.
 */
function FundingDialog({ project, onClose, onSaved }: DialogProps) {
  const { toast } = useToast();
  const [goal, setGoal] = useState(project.goalAmount);
  const [raised, setRaised] = useState(project.raisedAmount);
  const [donors, setDonors] = useState(project.donorsCount);
  const [extra, setExtra] = useState("");
  const [saving, setSaving] = useState(false);

  // Whether visitors see this project's figures (a per-project switch under the site-wide one).
  const visibility = useFundingVisibility();
  const [shown, setShown] = useState<boolean | null>(null);
  const shownBefore = visibility.ready ? !visibility.isProjectHidden(project.id) : null;
  useEffect(() => {
    if (shown === null && shownBefore !== null) setShown(shownBefore);
  }, [shown, shownBefore]);
  const shownChanged = shown !== null && shownBefore !== null && shown !== shownBefore;

  const title = project.title.ar || project.slug;
  const problem = fundingProblem(goal, raised, donors);
  const numbersChanged = goal !== project.goalAmount || raised !== project.raisedAmount || donors !== project.donorsCount;
  const changed = numbersChanged || shownChanged;
  const extraAmount = Number(extra);
  const canAdd = Number.isFinite(extraAmount) && extraAmount > 0;
  const funded = fundingOf(goal, raised).funded;

  const addExtra = () => {
    if (!canAdd) return;
    setRaised((current) => current + extraAmount);
    setExtra("");
  };

  const save = async () => {
    if (problem || saving) return;
    setSaving(true);
    try {
      if (numbersChanged) {
        await adminApi.update(
          "projects",
          project.id,
          { goal_amount: goal, raised_amount: raised, donors_count: donors },
          `تحديث التمويل: ${title} (مدفوع ${fmtMoney(raised)} من ${fmtMoney(goal)})`
        );
      }
      const visibilitySaved = shownChanged ? await visibility.setProjectVisible(project.id, Boolean(shown), title) : true;
      await onSaved();
      if (!visibilitySaved) return; // the switch already explained the failure; keep the dialog open
      toast({ tone: "success", title: "تم تحديث التمويل", description: title });
      onClose();
    } catch (err) {
      toast({ tone: "error", title: "تعذر الحفظ", description: errorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      onClose={saving ? () => undefined : onClose}
      title="تحديث تمويل المشروع"
      description={title}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={saving}>
            إلغاء
          </Button>
          <Button onClick={save} loading={saving} disabled={Boolean(problem) || !changed}>
            حفظ التمويل
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <FundingSummary goal={goal} raised={raised} quiet />

        <div className="grid grid-cols-2 gap-3">
          <Field label="المبلغ المستهدف (USD)">
            <Input type="number" dir="ltr" min={0} value={goal} onChange={(e) => setGoal(toNumber(e.target.value))} className="font-latin" />
          </Field>
          <Field label="المبلغ المدفوع (USD)" hint="يظهر للزوار باسم «مدفوع». المتبقي يُحسب تلقائياً.">
            <Input type="number" dir="ltr" min={0} value={raised} onChange={(e) => setRaised(toNumber(e.target.value))} className="font-latin" />
          </Field>
        </div>

        <Field label="عدد المتبرعين">
          <Input type="number" dir="ltr" min={0} step={1} value={donors} onChange={(e) => setDonors(toNumber(e.target.value))} className="font-latin" />
        </Field>

        <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <Switch
            checked={shown ?? true}
            onChange={setShown}
            disabled={shown === null || saving}
            label="إظهار أرقام هذا المشروع للزوار"
            description="عند الإيقاف تُخفى أرقام هذا المشروع وحده (المدفوع والمتبقي والمتبرعون)، وتبقى بطاقته ووصفه كما هي."
          />
          {visibility.ready && !visibility.visible && (
            <p className="text-[11px] leading-relaxed text-amber-700">
              ملاحظة: بيانات التمويل مخفية الآن عن كل الزوار (المفتاح العام أعلى قائمة المشاريع)، فلن تظهر أرقام أي مشروع حتى يُفعَّل.
            </p>
          )}
        </div>

        <div className="space-y-2 rounded-xl border border-dashed border-primary-300 bg-primary-50/50 p-4">
          <div className="text-xs font-extrabold text-slate-900">إضافة مبلغ وصل حديثاً</div>
          <p className="text-xs leading-relaxed text-slate-500">مثل تحويل بنكي أو تبرع نقدي وصل للجمعية. يُضاف إلى «المبلغ المدفوع» أعلاه قبل الحفظ.</p>
          <div className="flex gap-2">
            <Input
              type="number"
              dir="ltr"
              min={0}
              placeholder="0"
              value={extra}
              onChange={(e) => setExtra(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addExtra();
                }
              }}
              className="font-latin"
            />
            <Button variant="outline" icon={Plus} onClick={addExtra} disabled={!canAdd}>
              إضافة
            </Button>
          </div>
        </div>

        {problem && <Alert tone="error">{problem}</Alert>}
        {!problem && funded && project.status !== "completed" && (
          <Alert tone="info">اكتمل تمويل المشروع. يمكنك تغيير حالته إلى «مكتمل» من صفحة التعديل.</Alert>
        )}
      </div>
    </Modal>
  );
}

/** "تحديث التمويل" button for a list row; the dialog mounts only while open, so it always starts from the row's current numbers. */
export function FundingButton({ project, onSaved }: { project: Project; onSaved: () => void | Promise<void> }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-primary-200 bg-primary-50 px-2.5 py-1.5 text-xs font-bold text-primary-700 hover:bg-primary-100"
      >
        <Coins className="h-3.5 w-3.5" />
        تحديث التمويل
      </button>
      {open && <FundingDialog project={project} onClose={() => setOpen(false)} onSaved={onSaved} />}
    </>
  );
}
