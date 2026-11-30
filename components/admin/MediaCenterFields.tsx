"use client";

import { useRef } from "react";
import { Alert, Field, Input, Select } from "./ui";
import { FileField, UploadBox } from "./fields";
import type { Row } from "./SchemaForm";
import { youtubeId } from "@/components/media/shared";

/* ----------------------------------------------------------------------------
 * Controls of the media center editor that the plain schema fields cannot express:
 * uploading many photos at once, and a video that is either a YouTube link or a file.
 * ------------------------------------------------------------------------- */

/** Adds every chosen picture to the list as its own photo (captions can be filled in afterwards). */
export function BulkPhotoUpload({ row, replace }: { row: Row; replace: (next: Row) => void }) {
  // Uploads finish one after another; the ref always holds the list as it is after the previous one.
  const latest = useRef(row);
  latest.current = row;

  return (
    <Field label="رفع عدة صور دفعة واحدة" hint="اختر الصور من جهازك (يمكن تحديد عدة ملفات) فتُضاف كلها إلى القائمة أدناه، ثم أضف التعليق لما تشاء.">
      <UploadBox
        folder="images"
        multiple
        onUploaded={(result) => {
          const current = latest.current;
          replace({
            ...current,
            photos: [
              ...((current.photos as Row[]) ?? []),
              { id: `photo-${Date.now()}-${Math.round(Math.random() * 1e4)}`, image: result.url, caption: { ar: "", tr: "", en: "" } },
            ],
          });
        }}
      >
        <span className="text-xs font-bold text-slate-700">اسحب الصور هنا أو اضغط لاختيارها</span>
        <span className="text-[11px] text-slate-500">JPG أو PNG أو WebP، وتُحفظ في مكتبة الوسائط</span>
      </UploadBox>
    </Field>
  );
}

/** A video is either a YouTube link (no upload, plays from YouTube) or a file uploaded to the library. */
export function VideoSourceField({ row, replace }: { row: Row; replace: (next: Row) => void }) {
  const kind = row.kind === "file" ? "file" : "youtube";
  const url: string = row.url ?? "";
  const badLink = kind === "youtube" && url.trim() !== "" && !youtubeId(url);

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
      <Field label="نوع الفيديو">
        <Select value={kind} onChange={(event) => replace({ ...row, kind: event.target.value, url: "" })}>
          <option value="youtube">رابط يوتيوب</option>
          <option value="file">ملف مرفوع من الجهاز</option>
        </Select>
      </Field>

      {kind === "youtube" ? (
        <Field label="رابط الفيديو على يوتيوب" hint="يعمل الرابط العادي أو المختصر: youtube.com/watch?v=… أو youtu.be/…">
          <Input
            dir="ltr"
            value={url}
            onChange={(event) => replace({ ...row, url: event.target.value })}
            placeholder="https://www.youtube.com/watch?v=..."
            className="font-latin"
            invalid={badLink}
          />
        </Field>
      ) : (
        <FileField label="ملف الفيديو (MP4 أو WebM)" folder="videos" value={url} onChange={(next) => replace({ ...row, url: next })} hint="يُفضَّل ألا يتجاوز حجمه بضع عشرات من الميغابايت." />
      )}

      {badLink && <Alert tone="warning">لم يُتعرَّف على رابط يوتيوب في هذا النص. تأكد من نسخه كاملاً من شريط العنوان.</Alert>}
    </div>
  );
}
