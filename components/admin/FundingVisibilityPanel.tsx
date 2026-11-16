"use client";

import { Eye, EyeOff } from "lucide-react";
import { useContent } from "@/context/ContentContext";
import { isFundingVisible } from "@/lib/funding";
import { hasRole } from "./useAdminSession";
import { useAdminShell } from "./AdminShell";
import { useFundingVisibility } from "./useFundingVisibility";
import { Alert, Badge, Card, Switch } from "./ui";

/**
 * Master switch for the funding figures shown to visitors (raised, remaining, donors, progress).
 * The association has no fundraising permit yet, so the figures are hidden until an admin turns
 * them on; the page below keeps the numbers up to date either way.
 */
export function FundingVisibilityPanel() {
  const { session } = useAdminShell();
  const canChange = hasRole(session.role, "admin");
  const visibility = useFundingVisibility();
  const hiddenCount = visibility.hiddenProjects.length;

  return (
    <Card
      icon={visibility.visible ? Eye : EyeOff}
      title="ظهور بيانات التمويل للزوار"
      description="المبلغ المجموع وعدد المساهمين والمتبقي حتى اكتمال التمويل، على بطاقات المشاريع وصفحاتها. تُدار الأرقام دائماً من هنا، أما ظهورها للزوار فهذا المفتاح."
    >
      <div className="space-y-4">
        <Switch
          checked={visibility.visible}
          onChange={(checked) => void visibility.setVisible(checked)}
          disabled={!visibility.ready || visibility.saving || !canChange}
          label="إظهار بيانات التمويل في الموقع"
          description={
            visibility.visible
              ? "الأرقام ظاهرة للزوار الآن في المشاريع التي لم تُخفَ على حدة."
              : "الأرقام مخفية عن كل الزوار الآن، وتبقى بطاقات المشاريع وأوصافها كما هي. أوقف هذا الخيار لحين الحصول على إذن جمع التبرعات."
          }
        />

        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
          <Badge tone={visibility.visible ? "green" : "slate"}>{visibility.visible ? "ظاهرة" : "مخفية"}</Badge>
          {visibility.visible && hiddenCount > 0 && <Badge tone="amber">{hiddenCount} مشروع مخفي على حدة</Badge>}
          <span>لإخفاء مشروع واحد فقط استخدم زر «تحديث التمويل» في صفّه.</span>
        </div>

        {!canChange && <Alert tone="info">تغيير هذا المفتاح من صلاحية المدير. يمكنك تعديل أرقام المشاريع وإخفاء مشروع بعينه.</Alert>}
        {visibility.error && <Alert tone="error">{visibility.error}</Alert>}
      </div>
    </Card>
  );
}

/** Small tag for a project row: shows when visitors will not see that project's figures. */
export function FundingVisibilityBadge({ projectId }: { projectId: string }) {
  const { settings } = useContent();
  if (isFundingVisible(settings, projectId)) return null;
  return (
    <Badge tone="slate" className="gap-1">
      <EyeOff className="h-3 w-3" />
      مخفي عن الزوار
    </Badge>
  );
}
