"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { SiteSettings } from "@/types";
import { AdminApiError, adminApi, type Row } from "@/lib/adminClient";
import { rowsToSettings } from "@/lib/contentMappers";
import { useContent } from "@/context/ContentContext";
import { useAdminShell } from "@/components/admin/AdminShell";
import { hasRole } from "@/components/admin/useAdminSession";
import { EditorLayout } from "@/components/admin/EditorLayout";
import { SchemaForm, type FieldSchema } from "@/components/admin/SchemaForm";
import { useDraft } from "@/components/admin/useDraft";
import { Alert, Card, Loading, Tabs, errorMessage, useToast } from "@/components/admin/ui";

/* ----------------------------------------------------------------------------
 * Site settings (site_settings.general): contact details, brand media, page
 * hero photos, social links and the demo payment switch.
 * ------------------------------------------------------------------------- */

interface Section {
  id: string;
  label: string;
  path: string;
  schema: FieldSchema[];
}

const SECTIONS: Section[] = [
  {
    id: "contact",
    label: "بيانات التواصل",
    path: "/contact",
    schema: [
      { type: "text", key: "phone", label: "رقم الهاتف", dir: "ltr", width: "half", hint: "يظهر في الشريط العلوي والتذييل وصفحة التواصل." },
      { type: "text", key: "whatsapp", label: "رقم واتساب", dir: "ltr", width: "half", hint: "بالصيغة الدولية، مثل +90 5xx xxx xx xx" },
      { type: "text", key: "email", label: "البريد الإلكتروني", dir: "ltr", width: "half" },
      { type: "text", key: "mapsQuery", label: "رابط الموقع على الخرائط", dir: "ltr", width: "half", placeholder: "https://maps.app.goo.gl/...", hint: "الصق رابط «مشاركة» من خرائط Google، أو اكتب عنواناً نصياً. يُفتح عند الضغط على «الاتجاهات»." },
      {
        type: "group",
        key: "socials",
        label: "حسابات التواصل الاجتماعي",
        hint: "تظهر أيقوناتها في الشريط العلوي والتذييل وصفحة «تواصل معنا». الصق رابط الصفحة كاملاً أو اسم الحساب فقط. المنصة التي تتركها فارغة لا تظهر أيقونتها.",
        fields: [
          { type: "text", key: "facebook", label: "Facebook", dir: "ltr", width: "half", placeholder: "https://facebook.com/..." },
          { type: "text", key: "instagram", label: "Instagram", dir: "ltr", width: "half", placeholder: "https://instagram.com/..." },
          { type: "text", key: "x", label: "X (Twitter)", dir: "ltr", width: "half", placeholder: "https://x.com/..." },
          { type: "text", key: "threads", label: "Threads", dir: "ltr", width: "half", placeholder: "https://threads.com/@..." },
          { type: "text", key: "youtube", label: "YouTube", dir: "ltr", width: "half", placeholder: "https://youtube.com/@..." },
          { type: "text", key: "telegram", label: "Telegram", dir: "ltr", width: "half", placeholder: "https://t.me/..." },
          { type: "text", key: "tiktok", label: "TikTok", dir: "ltr", width: "half", placeholder: "https://tiktok.com/@..." },
          { type: "text", key: "linkedin", label: "LinkedIn", dir: "ltr", width: "half", placeholder: "https://linkedin.com/company/..." },
        ],
      },
    ],
  },
  {
    id: "brand",
    label: "الشعار والهوية",
    path: "/",
    schema: [
      { type: "image", key: "logo", label: "شعار الجمعية", aspect: "wide", hint: "يظهر في الشريط العلوي والتذييل ولوحة التحكم. يُفضَّل PNG بخلفية بيضاء." },
      { type: "image", key: "heroPoster", label: "صورة الواجهة الافتتاحية", aspect: "wide" },
      { type: "file", key: "heroVideo", label: "فيديو الواجهة الافتتاحية", folder: "videos" },
    ],
  },
  {
    id: "heroes",
    label: "صور الصفحات",
    path: "/about",
    schema: [
      { type: "image", key: "aboutHeroImage", label: "صفحة عن تواصل: الغلاف", aspect: "wide" },
      { type: "image", key: "aboutWhoImage", label: "صفحة عن تواصل: صورة «من نحن»", aspect: "square", hint: "تظهر داخل دائرة بجانب نص «من نحن»، فاختر صورة يقع موضوعها في المنتصف." },
      { type: "image", key: "aboutStoryImage", label: "صفحة عن تواصل: صورة «قصتنا»", aspect: "portrait", hint: "تظهر داخل شكل طولي بجانب خطوات القصة." },
      { type: "image", key: "sectorsHeroImage", label: "صفحة المجالات: الغلاف", aspect: "wide" },
      { type: "image", key: "sectorsIndexImage", label: "صفحة المجالات: صورة الفهرس", aspect: "wide" },
      { type: "image", key: "whereHeroImage", label: "صفحة أين نعمل", aspect: "wide" },
      { type: "image", key: "projectsHeroImage", label: "صفحة المشاريع", aspect: "wide" },
    ],
  },
  {
    id: "payments",
    label: "الدفع والتمويل",
    path: "/projects",
    schema: [
      {
        type: "boolean",
        key: "donationsEnabled",
        label: "تفعيل التبرعات على الموقع",
        hint: "المفتاح الرئيسي لكل ما يخص التبرع: زر «تبرع الآن» ونافذة التبرع، الحسابات البنكية وصفحتها، محوّل العملة، أقسام طلب الدعم والعبارات التي تدعو للتبرع. أبقِه متوقفاً ما دامت الجمعية لم تحصل على تصريح جمع التبرعات. وهو متوقف تبقى بيانات التمويل مخفية أيضاً مهما كان الخيار التالي.",
      },
      {
        type: "boolean",
        key: "showFunding",
        label: "إظهار بيانات جمع التبرعات للزوار",
        hint: "المبلغ المجموع وعدد المساهمين والمتبقي حتى اكتمال التمويل، على بطاقات المشاريع وصفحاتها. أوقفه ما دامت الجمعية لم تحصل على إذن جمع التبرعات؛ تبقى بطاقات المشاريع كما هي دون أرقام. لإخفاء مشروع واحد فقط استخدم «تحديث التمويل» في قائمة المشاريع.",
      },
      {
        type: "boolean",
        key: "demoPaymentMode",
        label: "وضع الدفع التجريبي",
        hint: "ما دام مفعّلاً تظهر للزوار إشارة أن التبرع تجريبي ولا يُخصم أي مبلغ. أوقفه فقط بعد ربط بوابة دفع حقيقية.",
      },
      {
        type: "group",
        key: "exchangeRates",
        label: "أسعار الصرف (كم تساوي العملة من دولار واحد)",
        hint: "تُحوَّل بها المبالغ المعروضة للزوار من الدولار إلى الليرة التركية واليورو والريال حين يختارون عملة غير الدولار. المبالغ نفسها تُحفظ دائماً بالدولار.",
        fields: [
          { type: "number", key: "TRY", label: "الليرة التركية (TRY)", width: "third", min: 0, step: 0.01 },
          { type: "number", key: "EUR", label: "اليورو (EUR)", width: "third", min: 0, step: 0.0001 },
          { type: "number", key: "SAR", label: "الريال السعودي (SAR)", width: "third", min: 0, step: 0.01 },
        ],
      },
    ],
  },
];

export default function AdminSettingsPage() {
  const { session } = useAdminShell();
  const { toast } = useToast();
  const { refresh } = useContent();
  const [saved, setSaved] = useState<SiteSettings | null>(null);
  const [error, setError] = useState("");
  const [schemaMissing, setSchemaMissing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState(SECTIONS[0].id);

  useEffect(() => {
    adminApi
      .list<{ key: string; data: unknown }>("site_settings")
      .then(({ data }) => setSaved(rowsToSettings(data)))
      .catch((err) => {
        if (err instanceof AdminApiError && err.status === 503) {
          setSchemaMissing(true);
          setSaved(rowsToSettings([]));
        } else setError(errorMessage(err));
      });
  }, []);

  const draft = useDraft<SiteSettings>("site_settings:general", saved, () => void save());

  async function save() {
    if (saving) return;
    setSaving(true);
    try {
      await adminApi.upsert("site_settings", { key: "general", data: draft.draft }, "حفظ إعدادات الموقع");
      draft.markSaved();
      toast({ tone: "success", title: "تم حفظ الإعدادات" });
      void refresh();
    } catch (err) {
      toast({ tone: "error", title: "تعذر الحفظ", description: errorMessage(err) });
    } finally {
      setSaving(false);
    }
  }

  if (!hasRole(session.role, "admin")) return <Alert tone="warning" title="هذه الصفحة للمدير فقط" />;
  if (error) return <Alert tone="error" title="تعذر تحميل الإعدادات">{error}</Alert>;
  if (!saved) return <Loading />;

  const section = SECTIONS.find((s) => s.id === tab) ?? SECTIONS[0];

  return (
    <EditorLayout
      title="إعدادات الموقع"
      description="بيانات التواصل وحسابات التواصل الاجتماعي والشعار وصور الصفحات ووضع الدفع وظهور بيانات التمويل. تُطبَّق على كل الصفحات فور الحفظ."
      draft={draft}
      saving={saving}
      onSave={save}
      preview={{ path: section.path, overrides: { settings: draft.draft } }}
    >
      {schemaMissing && (
        <Alert tone="warning" title="قاعدة البيانات غير مهيأة بعد">
          تُعرض القيم الافتراضية من ملفات الموقع. شغّل ملف supabase/schema.sql (التعليمات في صفحة الدخول) ليعمل الحفظ.
        </Alert>
      )}
      <Tabs tabs={SECTIONS.map((s) => ({ id: s.id, label: s.label }))} value={tab} onChange={setTab} />
      <Card title={section.label}>
        <SchemaForm key={section.id} schema={section.schema} value={draft.draft as unknown as Row} onChange={(next) => draft.setDraft(next as unknown as SiteSettings)} />
      </Card>
      {section.id === "contact" && (
        <p className="text-[11px] leading-relaxed text-slate-500">
          العنوان النصي (مثل «إسطنبول - تركيا») وساعات الدوام وعناوين أقسام التواصل تُعدَّل من <Link href="/admin/texts" className="font-bold text-primary-700 hover:underline">نصوص الموقع</Link> ضمن مجموعتي «التذييل» و«صفحة تواصل معنا». أما رقم الهاتف والبريد والواتساب والخريطة فمن هنا، وتظهر في الشريط العلوي والتذييل وصفحة التواصل.
        </p>
      )}
    </EditorLayout>
  );
}
