"use client";

import { useEffect, useMemo, useState } from "react";
import type { HomeContent, SiteSettings } from "@/types";
import { AdminApiError, adminApi, type Row } from "@/lib/adminClient";
import { rowsToHome, rowsToSettings } from "@/lib/contentMappers";
import { useContent } from "@/context/ContentContext";
import { useDonation } from "@/context/DonationContext";
import { EditorLayout } from "@/components/admin/EditorLayout";
import { FileField, ImageField } from "@/components/admin/fields";
import { SlideMediaFields } from "@/components/admin/HeroSlideMedia";
import { EMPTY_LOCALIZED, SchemaForm, localizedTitle, type FieldSchema } from "@/components/admin/SchemaForm";
import { useDraft } from "@/components/admin/useDraft";
import { Alert, Card, Loading, errorMessage, useToast } from "@/components/admin/ui";

/* ----------------------------------------------------------------------------
 * Home page editor: the opening video and poster (site_settings.general) and the
 * impact-story section (site_settings.home). Section titles live in site texts.
 * ------------------------------------------------------------------------- */

interface HomeDraft {
  home: HomeContent;
  heroVideo: string;
  heroPoster: string;
}

/** The opening slider: each slide is a photo or a video with optional text, a phone version and a focus point. */
const SLIDES_SCHEMA: FieldSchema[] = [
  {
    type: "list",
    key: "heroSlides",
    label: "الشرائح",
    addLabel: "إضافة شريحة",
    hint: "تتبدل الشرائح تلقائياً. إن لم توجد شريحة ظاهرة يُعرض فيديو الواجهة الافتتاحية أدناه إن وُجد، وإلا صورة الغلاف.",
    newItem: () => ({
      id: `slide-${Date.now()}`,
      type: "image",
      active: true,
      src: "",
      mobileSrc: "",
      poster: "",
      focusX: 50,
      focusY: 50,
      title: EMPTY_LOCALIZED(),
      description: EMPTY_LOCALIZED(),
      ctaLabel: EMPTY_LOCALIZED(),
      ctaHref: "",
      playOnClick: false,
      linkSlide: false,
      contain: false,
    }),
    itemTitle: (item, index) =>
      `${item.type === "video" ? "فيديو" : "صورة"} · ${localizedTitle(item.title, `شريحة ${index + 1}`)}${item.active === false ? " (مخفية)" : ""}`,
    item: [
      {
        type: "select",
        key: "type",
        label: "نوع الشريحة",
        width: "half",
        options: [
          { value: "image", label: "صورة" },
          { value: "video", label: "فيديو" },
        ],
      },
      { type: "boolean", key: "active", label: "ظاهرة للزوار", hint: "أوقفها لإخفاء الشريحة دون حذفها.", width: "half" },
      { type: "custom", key: "slideMedia", label: "الوسائط", render: (row, replace) => <SlideMediaFields row={row} replace={replace} /> },
      {
        type: "boolean",
        key: "playOnClick",
        label: "فيديو يُشغَّل بالضغط",
        hint: "لشرائح الفيديو: تظهر صورة الغلاف وعليها زر تشغيل، ويعمل الفيديو بصوته في نافذة عند الضغط، بدل أن يدور صامتاً في الخلفية. يلزم اختيار صورة الغلاف.",
      },
      {
        type: "localized",
        key: "title",
        label: "العنوان (اختياري)",
        hint: "إن تُركت العناوين والنصوص والزر فارغة تظهر العبارات الافتتاحية الافتراضية للموقع (من «نصوص الموقع»).",
      },
      { type: "localized", key: "description", label: "النص (اختياري)", multiline: true, rows: 2 },
      { type: "localized", key: "ctaLabel", label: "نص الزر (اختياري)" },
      { type: "text", key: "ctaHref", label: "رابط الزر", dir: "ltr", placeholder: "/projects  أو  https://...", hint: "مسار داخل الموقع مثل /projects أو رابط كامل." },
      {
        type: "boolean",
        key: "linkSlide",
        label: "الضغط على الشريحة كلها يفتح الرابط",
        hint: "مثلاً شريحة فيها شعار جهة شريكة: أي ضغطة على الصورة تنقل الزائر إلى الرابط أعلاه، لا الزر وحده.",
      },
      {
        type: "boolean",
        key: "contain",
        label: "صورة كاملة على خلفية بيضاء (لشعار)",
        hint: "لشرائح الصور: تظهر الصورة كاملة دون قص على خلفية بيضاء، ولا يُكتب فوقها نص. تناسب شعار جهة شريكة، ويبقى العنوان اسماً للشريحة يقرؤه قارئ الشاشة.",
      },
    ],
  },
];

export default function AdminHomePage() {
  const { toast } = useToast();
  const { refresh } = useContent();
  const { projects } = useDonation();
  const [saved, setSaved] = useState<HomeDraft | null>(null);
  const [general, setGeneral] = useState<Partial<SiteSettings>>({});
  const [error, setError] = useState("");
  const [schemaMissing, setSchemaMissing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi
      .list<{ key: string; data: unknown }>("site_settings")
      .then(({ data }) => {
        const settings = rowsToSettings(data);
        setGeneral((data.find((r) => r.key === "general")?.data as Partial<SiteSettings>) ?? {});
        setSaved({ home: rowsToHome(data), heroVideo: settings.heroVideo, heroPoster: settings.heroPoster });
      })
      .catch((err) => {
        if (err instanceof AdminApiError && err.status === 503) {
          setSchemaMissing(true);
          const settings = rowsToSettings([]);
          setSaved({ home: rowsToHome([]), heroVideo: settings.heroVideo, heroPoster: settings.heroPoster });
        } else setError(errorMessage(err));
      });
  }, []);

  const draft = useDraft<HomeDraft>("site_settings:home", saved, () => void save());

  async function save() {
    if (saving) return;
    setSaving(true);
    try {
      await adminApi.upsertMany(
        "site_settings",
        [
          { key: "home", data: draft.draft.home },
          { key: "general", data: { ...general, heroVideo: draft.draft.heroVideo, heroPoster: draft.draft.heroPoster } },
        ],
        "حفظ محتوى الصفحة الرئيسية"
      );
      setGeneral((g) => ({ ...g, heroVideo: draft.draft.heroVideo, heroPoster: draft.draft.heroPoster }));
      draft.markSaved();
      toast({ tone: "success", title: "تم حفظ الصفحة الرئيسية" });
      void refresh();
    } catch (err) {
      toast({ tone: "error", title: "تعذر الحفظ", description: errorMessage(err) });
    } finally {
      setSaving(false);
    }
  }

  const storySchema = useMemo<FieldSchema[]>(
    () => [
      { type: "localized", key: "impactHeadline", label: "الفقرة التعريفية فوق القصص", multiline: true, rows: 3 },
      {
        type: "list",
        key: "impactStories",
        label: "قصص الأثر",
        addLabel: "إضافة قصة",
        hint: "تتبدل تلقائياً كل بضع ثوانٍ؛ يُنصح بثلاث إلى خمس قصص.",
        newItem: () => ({
          id: `story-${Date.now()}`,
          projectSlug: projects[0]?.slug ?? "",
          iconName: "Droplets",
          title: EMPTY_LOCALIZED(),
          description: EMPTY_LOCALIZED(),
          image: "",
          gaugeHeader: EMPTY_LOCALIZED(),
          gaugeValue: EMPTY_LOCALIZED(),
          gaugeSub: EMPTY_LOCALIZED(),
          gaugeProgress: 0.8,
          gaugeFootnote: EMPTY_LOCALIZED(),
        }),
        itemTitle: (item) => localizedTitle(item.title, "قصة جديدة"),
        item: [
          { type: "localized", key: "title", label: "العنوان" },
          { type: "localized", key: "description", label: "الوصف", multiline: true, rows: 2 },
          { type: "image", key: "image", label: "الصورة" },
          {
            type: "select",
            key: "projectSlug",
            label: "المشروع المرتبط",
            width: "half",
            options: projects.map((p) => ({ value: p.slug, label: p.title.ar })),
          },
          { type: "icon", key: "iconName", label: "الأيقونة", width: "half" },
          { type: "localized", key: "gaugeHeader", label: "عنوان المؤشر" },
          { type: "localized", key: "gaugeValue", label: "قيمة المؤشر (مثل +32K)" },
          { type: "localized", key: "gaugeSub", label: "وصف القيمة" },
          { type: "number", key: "gaugeProgress", label: "نسبة امتلاء المؤشر (0 إلى 1)", min: 0, max: 1, step: 0.01, width: "half" },
          { type: "localized", key: "gaugeFootnote", label: "ملاحظة أسفل المؤشر", multiline: true, rows: 2 },
        ],
      },
    ],
    [projects]
  );

  if (error) return <Alert tone="error" title="تعذر تحميل البيانات">{error}</Alert>;
  if (!saved) return <Loading />;

  const previewSettings = { ...rowsToSettings([{ key: "general", data: general }]), heroVideo: draft.draft.heroVideo, heroPoster: draft.draft.heroPoster };

  return (
    <EditorLayout
      title="الصفحة الرئيسية"
      description="شرائح الواجهة الافتتاحية (صور وفيديوهات) وقصص الأثر. بقية نصوص الصفحة (العناوين والأزرار) تُعدَّل من «نصوص الموقع»."
      draft={draft}
      saving={saving}
      onSave={save}
      preview={{ path: "/", overrides: { home: draft.draft.home, settings: previewSettings } }}
    >
      {schemaMissing && (
        <Alert tone="warning" title="قاعدة البيانات غير مهيأة بعد">
          تُعرض القيم الافتراضية من ملفات الموقع. شغّل ملف supabase/schema.sql (التعليمات في صفحة الدخول) ليعمل الحفظ.
        </Alert>
      )}
      <Card title="شرائح الواجهة الافتتاحية" description="صور وفيديوهات بالتناوب في أعلى الصفحة الرئيسية، لكل شريحة نسخة جوال ونقطة تركيز.">
        <SchemaForm schema={SLIDES_SCHEMA} value={draft.draft.home as unknown as Row} onChange={(next) => draft.setDraft((d) => ({ ...d, home: next as unknown as HomeContent }))} />
      </Card>

      <Card title="الواجهة الافتتاحية الافتراضية" description="الفيديو والصورة اللذان يظهران عندما لا توجد أي شريحة ظاهرة في القائمة أعلاه.">
        <div className="space-y-5">
          <FileField label="فيديو الخلفية (MP4 أو WebM)" folder="videos" value={draft.draft.heroVideo} onChange={(url) => draft.setDraft((d) => ({ ...d, heroVideo: url }))} />
          <ImageField label="صورة الغلاف (تظهر قبل تحميل الفيديو)" aspect="wide" value={draft.draft.heroPoster} onChange={(url) => draft.setDraft((d) => ({ ...d, heroPoster: url }))} />
        </div>
      </Card>

      <Card title="قصة الأثر" description="القسم التفاعلي الذي يعرض قصص المشاريع ومؤشراتها.">
        <SchemaForm schema={storySchema} value={draft.draft.home as unknown as Row} onChange={(next) => draft.setDraft((d) => ({ ...d, home: next as unknown as HomeContent }))} />
      </Card>
    </EditorLayout>
  );
}
