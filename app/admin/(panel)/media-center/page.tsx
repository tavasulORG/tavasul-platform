"use client";

import { useEffect, useMemo, useState } from "react";
import type { MediaCenterContent } from "@/types";
import { AdminApiError, adminApi, type Row } from "@/lib/adminClient";
import { rowsToMedia } from "@/lib/contentMappers";
import { useContent } from "@/context/ContentContext";
import { useDonation } from "@/context/DonationContext";
import { EditorLayout } from "@/components/admin/EditorLayout";
import { BulkPhotoUpload, VideoSourceField } from "@/components/admin/MediaCenterFields";
import { EMPTY_LOCALIZED, SchemaForm, localizedTitle, type FieldSchema } from "@/components/admin/SchemaForm";
import { useDraft } from "@/components/admin/useDraft";
import { Alert, Card, Loading, Tabs, errorMessage, useToast } from "@/components/admin/ui";

/* ----------------------------------------------------------------------------
 * Media center editor (site_settings, key = "media"): reports, publications, photos,
 * videos and success stories shown on /media. Each list is edited in its own tab.
 * ------------------------------------------------------------------------- */

type TabId = "reports" | "publications" | "photos" | "videos" | "stories";

const TABS: { id: TabId; label: string }[] = [
  { id: "reports", label: "التقارير" },
  { id: "publications", label: "الإصدارات" },
  { id: "photos", label: "الصور" },
  { id: "videos", label: "الفيديوهات" },
  { id: "stories", label: "قصص النجاح" },
];

const DESCRIPTIONS: Record<TabId, string> = {
  reports: "تقارير مالية وسنوية وميدانية بصيغة PDF. تظهر كقائمة مرتبة، وأول عنصر هو الأعلى.",
  publications: "كتيبات ونشرات ومطبوعات بصيغة PDF. تظهر بأغلفتها كأنها كتب.",
  photos: "معرض صور الجمعية. كل سابع صورة تظهر بحجم كبير، وتفتح الصورة في عارض بالتعليق.",
  videos: "فيديوهات من يوتيوب أو مرفوعة من الجهاز. أول فيديو يظهر بحجم كبير.",
  stories: "حكايات الأسر والمجتمعات المستفيدة. أول قصة تظهر مميزة بعرض الصفحة، ويُفتح النص الكامل عند الضغط عليها.",
};

function documentFields(): FieldSchema[] {
  return [
    { type: "localized", key: "title", label: "العنوان", required: true },
    { type: "localized", key: "description", label: "وصف قصير (اختياري)", multiline: true, rows: 2 },
    { type: "text", key: "year", label: "السنة أو الفترة", dir: "ltr", width: "half", placeholder: "2025", hint: "تظهر على بطاقة التقرير أو الإصدار." },
    { type: "file", key: "file", label: "ملف PDF", folder: "documents", sizeKey: "size", width: "half", hint: "يُحسب حجم الملف تلقائياً عند الرفع." },
    { type: "image", key: "cover", label: "صورة الغلاف (اختيارية)", aspect: "portrait", hint: "للإصدارات: صورة عمودية. إن تُركت فارغة يظهر غلاف بلون الهوية بعنوان الإصدار." },
  ];
}

const newDocument = (prefix: string) => (): Row => ({
  id: `${prefix}-${Date.now()}`,
  title: EMPTY_LOCALIZED(),
  description: EMPTY_LOCALIZED(),
  year: String(new Date().getFullYear()),
  cover: "",
  file: "",
  size: "",
});

export default function AdminMediaCenterPage() {
  const { toast } = useToast();
  const { refresh, sectors } = useContent();
  const { projects } = useDonation();
  const [saved, setSaved] = useState<MediaCenterContent | null>(null);
  const [error, setError] = useState("");
  const [schemaMissing, setSchemaMissing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<TabId>("reports");

  useEffect(() => {
    adminApi
      .list<{ key: string; data: unknown }>("site_settings")
      .then(({ data }) => setSaved(rowsToMedia(data)))
      .catch((err) => {
        if (err instanceof AdminApiError && err.status === 503) {
          setSchemaMissing(true);
          setSaved(rowsToMedia([]));
        } else setError(errorMessage(err));
      });
  }, []);

  const draft = useDraft<MediaCenterContent>("site_settings:media", saved, () => void save());

  async function save() {
    if (saving) return;
    setSaving(true);
    try {
      await adminApi.upsert("site_settings", { key: "media", data: draft.draft }, "حفظ المركز الإعلامي");
      draft.markSaved();
      toast({ tone: "success", title: "تم حفظ المركز الإعلامي" });
      void refresh();
    } catch (err) {
      toast({ tone: "error", title: "تعذر الحفظ", description: errorMessage(err) });
    } finally {
      setSaving(false);
    }
  }

  const schemas = useMemo<Record<TabId, FieldSchema[]>>(
    () => ({
      reports: [
        {
          type: "list",
          key: "reports",
          label: "التقارير",
          addLabel: "إضافة تقرير",
          newItem: newDocument("report"),
          itemTitle: (item, index) => `${item.year ? `${item.year} · ` : ""}${localizedTitle(item.title, `تقرير ${index + 1}`)}`,
          item: documentFields(),
        },
      ],
      publications: [
        {
          type: "list",
          key: "publications",
          label: "الإصدارات",
          addLabel: "إضافة إصدار",
          newItem: newDocument("pub"),
          itemTitle: (item, index) => `${item.year ? `${item.year} · ` : ""}${localizedTitle(item.title, `إصدار ${index + 1}`)}`,
          item: documentFields(),
        },
      ],
      photos: [
        { type: "custom", key: "bulkPhotos", label: "رفع عدة صور", render: (row, replace) => <BulkPhotoUpload row={row} replace={replace} /> },
        {
          type: "list",
          key: "photos",
          label: "الصور",
          addLabel: "إضافة صورة",
          newItem: () => ({ id: `photo-${Date.now()}`, image: "", caption: EMPTY_LOCALIZED() }),
          itemTitle: (item, index) => localizedTitle(item.caption, `صورة ${index + 1}`),
          item: [
            { type: "image", key: "image", label: "الصورة" },
            { type: "localized", key: "caption", label: "التعليق (اختياري)" },
          ],
        },
      ],
      videos: [
        {
          type: "list",
          key: "videos",
          label: "الفيديوهات",
          addLabel: "إضافة فيديو",
          newItem: () => ({ id: `video-${Date.now()}`, title: EMPTY_LOCALIZED(), description: EMPTY_LOCALIZED(), kind: "youtube", url: "", cover: "", date: new Date().toISOString().slice(0, 10), sectorSlug: "", projectSlug: "" }),
          itemTitle: (item, index) => localizedTitle(item.title, `فيديو ${index + 1}`),
          item: [
            { type: "localized", key: "title", label: "العنوان", required: true },
            { type: "localized", key: "description", label: "وصف (اختياري)", multiline: true, rows: 2 },
            { type: "custom", key: "source", label: "مصدر الفيديو", render: (row, replace) => <VideoSourceField row={row} replace={replace} /> },
            { type: "image", key: "cover", label: "صورة الغلاف (اختيارية)", hint: "فيديوهات يوتيوب تستعمل صورتها المصغّرة تلقائياً إن تُركت فارغة." },
            { type: "date", key: "date", label: "التاريخ", width: "half" },
            {
              type: "select",
              key: "sectorSlug",
              label: "يظهر أيضاً في مجال العمل (اختياري)",
              width: "half",
              hint: "يُعرض الفيديو بعنوان «من الميدان» داخل هذا المجال في صفحة «مجالات العمل». أول فيديو مرتبط بالمجال هو الذي يظهر.",
              options: [{ value: "", label: "— بدون —" }, ...sectors.map((s) => ({ value: s.slug, label: s.title.ar }))],
            },
            {
              type: "select",
              key: "projectSlug",
              label: "يظهر أيضاً في صفحة المشروع (اختياري)",
              width: "half",
              hint: "يُعرض الفيديو بعنوان «من الميدان» في صفحة هذا المشروع.",
              options: [{ value: "", label: "— بدون —" }, ...projects.map((p) => ({ value: p.slug, label: p.title.ar }))],
            },
          ],
        },
      ],
      stories: [
        {
          type: "list",
          key: "stories",
          label: "قصص النجاح",
          addLabel: "إضافة قصة",
          newItem: () => ({ id: `story-${Date.now()}`, title: EMPTY_LOCALIZED(), excerpt: EMPTY_LOCALIZED(), body: EMPTY_LOCALIZED(), image: "", location: EMPTY_LOCALIZED(), date: "", projectSlug: "" }),
          itemTitle: (item, index) => localizedTitle(item.title, `قصة ${index + 1}`),
          item: [
            { type: "localized", key: "title", label: "عنوان القصة", required: true },
            { type: "localized", key: "excerpt", label: "مقدمة قصيرة", multiline: true, rows: 3, hint: "تظهر على البطاقة وفي بداية القصة." },
            { type: "localized", key: "body", label: "النص الكامل (اختياري)", multiline: true, rows: 8, hint: "إن تُرك فارغاً يُعرض نص المقدمة عند فتح القصة. الأسطر الفارغة تصنع فقرات." },
            { type: "image", key: "image", label: "الصورة" },
            { type: "localized", key: "location", label: "المكان (اختياري)" },
            { type: "date", key: "date", label: "التاريخ (اختياري)", width: "half" },
            {
              type: "select",
              key: "projectSlug",
              label: "المشروع المرتبط (اختياري)",
              width: "half",
              options: [{ value: "", label: "— بدون —" }, ...projects.map((p) => ({ value: p.slug, label: p.title.ar }))],
            },
          ],
        },
      ],
    }),
    [projects, sectors]
  );

  if (error) return <Alert tone="error" title="تعذر تحميل البيانات">{error}</Alert>;
  if (!saved) return <Loading />;

  return (
    <EditorLayout
      title="المركز الإعلامي"
      description="التقارير والإصدارات والصور والفيديوهات وقصص النجاح التي تظهر في صفحة «الإعلام»."
      draft={draft}
      saving={saving}
      onSave={save}
      preview={{ path: `/media#${tab}`, overrides: { media: draft.draft } }}
    >
      {schemaMissing && (
        <Alert tone="warning" title="قاعدة البيانات غير مهيأة بعد">
          تُعرض القيم الافتراضية من ملفات الموقع. شغّل ملف supabase/schema.sql (التعليمات في صفحة الدخول) ليعمل الحفظ.
        </Alert>
      )}

      <Tabs tabs={TABS} value={tab} onChange={(id) => setTab(id as TabId)} />

      <Card title={TABS.find((t) => t.id === tab)?.label} description={DESCRIPTIONS[tab]}>
        <SchemaForm key={tab} schema={schemas[tab]} value={draft.draft as unknown as Row} onChange={(next) => draft.setDraft(next as unknown as MediaCenterContent)} />
      </Card>
    </EditorLayout>
  );
}
