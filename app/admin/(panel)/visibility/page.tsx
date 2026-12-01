"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Eye, HandCoins, Home } from "lucide-react";
import type { HideablePage, SiteSettings } from "@/types";
import { AdminApiError, adminApi } from "@/lib/adminClient";
import { rowsToSettings } from "@/lib/contentMappers";
import { HIDEABLE_PAGES } from "@/lib/visibility";
import { useContent } from "@/context/ContentContext";
import { useAdminShell } from "@/components/admin/AdminShell";
import { hasRole } from "@/components/admin/useAdminSession";
import { EditorLayout } from "@/components/admin/EditorLayout";
import { useDraft } from "@/components/admin/useDraft";
import { Alert, Badge, Card, Loading, Switch, errorMessage, useToast } from "@/components/admin/ui";

/* ----------------------------------------------------------------------------
 * What visitors see: whole pages, donating, the funding figures and the home
 * page's impact story. The switches are four fields of site_settings.general;
 * only those fields are written, the rest of the row is kept as it was read.
 * The site applies them through lib/visibility.ts and lib/funding.ts.
 * ------------------------------------------------------------------------- */

type VisibilityDraft = Pick<SiteSettings, "hiddenPages" | "showDonations" | "showImpactStory" | "showFunding">;

function visibilityOf(settings: SiteSettings): VisibilityDraft {
  return {
    hiddenPages: settings.hiddenPages,
    showDonations: settings.showDonations,
    showImpactStory: settings.showImpactStory,
    showFunding: settings.showFunding,
  };
}

/** `feminine` follows the gender of the thing named beside the badge (صفحة ظاهرة، قسم ظاهر). */
function StateBadge({ visible, feminine = false }: { visible: boolean; feminine?: boolean }) {
  const text = visible ? (feminine ? "ظاهرة" : "ظاهر") : feminine ? "مخفية" : "مخفي";
  return <Badge tone={visible ? "green" : "slate"}>{text}</Badge>;
}

function hiddenPagesLabel(count: number): string {
  if (count === 1) return "صفحة واحدة مخفية";
  if (count === 2) return "صفحتان مخفيتان";
  return `${count} صفحات مخفية`;
}

export default function AdminVisibilityPage() {
  const { session } = useAdminShell();
  const { toast } = useToast();
  const { refresh } = useContent();
  /** The stored row as it is, so a save changes the visibility fields and nothing else. */
  const [general, setGeneral] = useState<Partial<SiteSettings>>({});
  const [saved, setSaved] = useState<VisibilityDraft | null>(null);
  const [error, setError] = useState("");
  const [schemaMissing, setSchemaMissing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi
      .list<{ key: string; data: unknown }>("site_settings")
      .then(({ data }) => {
        setGeneral((data.find((row) => row.key === "general")?.data as Partial<SiteSettings>) ?? {});
        setSaved(visibilityOf(rowsToSettings(data)));
      })
      .catch((err) => {
        if (err instanceof AdminApiError && err.status === 503) {
          setSchemaMissing(true);
          setSaved(visibilityOf(rowsToSettings([])));
        } else setError(errorMessage(err));
      });
  }, []);

  const draft = useDraft<VisibilityDraft>("site_settings:visibility", saved, () => void save());
  const value = draft.draft;

  async function save() {
    if (saving) return;
    setSaving(true);
    try {
      const next = { ...general, ...draft.draft };
      await adminApi.upsert("site_settings", { key: "general", data: next }, "تغيير ما يظهر للزوار (إظهار وإخفاء)");
      setGeneral(next);
      draft.markSaved();
      toast({ tone: "success", title: "تم الحفظ", description: "يظهر التغيير للزوار عند تحميل الصفحة التالي." });
      void refresh();
    } catch (err) {
      toast({ tone: "error", title: "تعذر الحفظ", description: errorMessage(err) });
    } finally {
      setSaving(false);
    }
  }

  // The preview shows the site as visitors would see it with the switches as they stand now.
  const previewSettings = useMemo(
    () => ({ ...rowsToSettings([{ key: "general", data: general }]), ...value }),
    [general, value]
  );

  if (!hasRole(session.role, "admin")) return <Alert tone="warning" title="هذه الصفحة للمدير فقط" />;
  if (error) return <Alert tone="error" title="تعذر تحميل الإعدادات">{error}</Alert>;
  if (!saved) return <Loading />;

  const hidden = new Set<HideablePage>(value.hiddenPages);
  const setPage = (key: HideablePage, visible: boolean) =>
    draft.setDraft((current) => ({
      ...current,
      // Kept in menu order whatever the order of the clicks.
      hiddenPages: HIDEABLE_PAGES.map((page) => page.key).filter((item) => (item === key ? !visible : current.hiddenPages.includes(item))),
    }));

  return (
    <EditorLayout
      title="إظهار وإخفاء"
      description="ما يراه زوار الموقع: الصفحات، والتبرع، وأقسام من الصفحة الرئيسية. المخفي يبقى محفوظاً في لوحة التحكم ويعود كما هو عند إظهاره."
      draft={draft}
      saving={saving}
      onSave={save}
      preview={{ path: "/", overrides: { settings: previewSettings } }}
      status={hidden.size > 0 ? <Badge tone="amber">{hiddenPagesLabel(hidden.size)}</Badge> : undefined}
    >
      {schemaMissing && (
        <Alert tone="warning" title="قاعدة البيانات غير مهيأة بعد">
          تُعرض القيم الافتراضية من ملفات الموقع. شغّل ملف supabase/schema.sql (التعليمات في صفحة الدخول) ليعمل الحفظ.
        </Alert>
      )}

      <Card
        icon={Eye}
        title="صفحات الموقع"
        description="الصفحة المخفية تخرج من القائمة والتذييل ومن كل زر يقود إليها، ومن يفتح عنوانها مباشرة يرى إشعار «هذه الصفحة غير متاحة حالياً». الصفحة الرئيسية ظاهرة دائماً."
        bodyClassName="p-0"
      >
        <ul className="divide-y divide-slate-100">
          {HIDEABLE_PAGES.map((page) => {
            const visible = !hidden.has(page.key);
            return (
              <li key={page.key} className="px-5 py-4">
                <Switch
                  checked={visible}
                  onChange={(checked) => setPage(page.key, checked)}
                  label={
                    <span className="flex flex-wrap items-center gap-2">
                      {page.label}
                      <StateBadge visible={visible} feminine />
                    </span>
                  }
                  description={
                    <>
                      {page.note} ·{" "}
                      <bdi dir="ltr" className="font-latin">
                        {page.path}
                      </bdi>
                    </>
                  }
                />
              </li>
            );
          })}
        </ul>
      </Card>

      <Card icon={HandCoins} title="التبرع والتمويل" description="أبقِ المفتاحين موقوفين إلى حين حصول الجمعية على إذن جمع التبرعات.">
        <div className="space-y-5">
          <Switch
            checked={value.showDonations}
            onChange={(checked) => draft.setDraft((current) => ({ ...current, showDonations: checked }))}
            label={
              <span className="flex flex-wrap items-center gap-2">
                التبرع عبر الموقع
                <StateBadge visible={value.showDonations} />
              </span>
            }
            description="أزرار «تبرع الآن» في كل الصفحات، ونافذة التبرع السريع، واختيار المبلغ في صفحة المشروع، وصفحة التبرع، واختيار العملة في الشريط العلوي."
          />
          <Switch
            checked={value.showFunding}
            onChange={(checked) => draft.setDraft((current) => ({ ...current, showFunding: checked }))}
            label={
              <span className="flex flex-wrap items-center gap-2">
                بيانات تمويل المشاريع
                <StateBadge visible={value.showFunding} feminine />
              </span>
            }
            description="المبلغ المجموع والمتبقي وعدد المساهمين على بطاقات المشاريع وصفحاتها. هو المفتاح نفسه الموجود أعلى صفحة «المشاريع» في لوحة التحكم."
          />
          <p className="text-[11px] leading-relaxed text-slate-500">
            الحسابات البنكية صفحة مستقلة: تُخفى من قائمة الصفحات أعلاه، ومعها صندوق الحسابات في الصفحة الرئيسية.
          </p>
        </div>
      </Card>

      <Card icon={Home} title="أقسام الصفحة الرئيسية">
        <div className="space-y-5">
          <Switch
            checked={value.showImpactStory}
            onChange={(checked) => draft.setDraft((current) => ({ ...current, showImpactStory: checked }))}
            label={
              <span className="flex flex-wrap items-center gap-2">
                قسم «قصة أثر ميداني مستدام»
                <StateBadge visible={value.showImpactStory} />
              </span>
            }
            description={
              <>
                الشريط الذي يعرض قصص المشاريع ومؤشراتها بالتناوب. تبقى القصص قابلة للتحرير من{" "}
                <Link href="/admin/home" className="font-bold text-primary-700 hover:underline">
                  الصفحة الرئيسية
                </Link>{" "}
                وهو مخفي.
              </>
            }
          />
          <p className="text-[11px] leading-relaxed text-slate-500">
            أقسام المشاريع العاجلة والمجالات وأين نعمل والحسابات البنكية تتبع صفحاتها: يختفي القسم حين تُخفى صفحته.
          </p>
        </div>
      </Card>
    </EditorLayout>
  );
}
