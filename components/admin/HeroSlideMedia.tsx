"use client";

import { assetUrl } from "@/lib/assets";
import { FileField, ImageField } from "./fields";
import type { Row } from "./SchemaForm";
import { Field, cn } from "./ui";

/* ----------------------------------------------------------------------------
 * Media of one opening slide: the photo or video, an optional phone version, and a
 * click-to-set focus point with a live look at the desktop and phone crops, so the
 * subject of the picture stays in view on every screen.
 * ------------------------------------------------------------------------- */

function clamp(n: number) {
  return Math.min(100, Math.max(0, Math.round(n)));
}

function Crop({ src, x, y, className, label }: { src: string; x: number; y: number; className: string; label: string }) {
  return (
    <figure className="space-y-1.5">
      <div className={cn("overflow-hidden rounded-lg border border-slate-200 bg-slate-200", className)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={assetUrl(src)} alt="" className="h-full w-full object-cover" style={{ objectPosition: `${x}% ${y}%` }} />
      </div>
      <figcaption className="text-center text-[11px] font-bold text-slate-500">{label}</figcaption>
    </figure>
  );
}

export function SlideMediaFields({ row, replace }: { row: Row; replace: (next: Row) => void }) {
  const set = (patch: Row) => replace({ ...row, ...patch });
  const isVideo = row.type === "video";
  const x = Number.isFinite(Number(row.focusX)) ? Number(row.focusX) : 50;
  const y = Number.isFinite(Number(row.focusY)) ? Number(row.focusY) : 50;
  // The still used for the focus picker and the previews: the photo itself, or a video's poster.
  const still: string = isVideo ? row.poster : row.src;
  const phoneStill: string = isVideo ? row.poster : row.mobileSrc || row.src;

  return (
    <div className="space-y-5 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
      {isVideo ? (
        <>
          <FileField
            label="الفيديو (MP4 أو WebM)"
            folder="videos"
            value={row.src}
            onChange={(url) => set({ src: url })}
            hint="يُفضَّل ألا يتجاوز 8 ميغابايت، بمقاس 1920×1080، وبلا صوت. يبدأ تحميله بعد اكتمال الصفحة."
          />
          <ImageField
            label="صورة الغلاف"
            aspect="wide"
            value={row.poster}
            onChange={(url) => set({ poster: url })}
            hint="تظهر فور فتح الصفحة وقبل تشغيل الفيديو، ويُكتفى بها على الاتصالات البطيئة. وتُستخدم لضبط نقطة التركيز أدناه."
          />
          <FileField
            label="فيديو خاص بالجوال (اختياري)"
            folder="videos"
            value={row.mobileSrc}
            onChange={(url) => set({ mobileSrc: url })}
            hint="بمقاس عمودي مثل 1080×1920. إن تُرك فارغاً يُستخدم الفيديو الأساسي مقصوصاً حول نقطة التركيز."
          />
        </>
      ) : (
        <>
          <ImageField label="الصورة" aspect="wide" value={row.src} onChange={(url) => set({ src: url })} hint="يُفضَّل أن يكون عرضها 1920 بكسل أو أكثر." />
          <ImageField
            label="نسخة الجوال (اختيارية)"
            aspect="portrait"
            value={row.mobileSrc}
            onChange={(url) => set({ mobileSrc: url })}
            hint="صورة عمودية مثل 1080×1600 تظهر على الهواتف. إن تُركت فارغة تُستخدم الصورة الأساسية مقصوصة حول نقطة التركيز."
          />
        </>
      )}

      {still ? (
        <Field
          label="نقطة التركيز"
          hint="اضغط على الجزء الذي يجب أن يبقى ظاهراً دائماً (وجوه الأشخاص مثلاً). تتبعه الصورة عند القص على شاشات الحاسوب والجوال."
        >
          <div className="grid gap-4 sm:grid-cols-[minmax(0,320px)_1fr]">
            <div
              className="relative cursor-crosshair overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
              onClick={(event) => {
                const box = event.currentTarget.getBoundingClientRect();
                set({ focusX: clamp(((event.clientX - box.left) / box.width) * 100), focusY: clamp(((event.clientY - box.top) / box.height) * 100) });
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={assetUrl(still)} alt="" draggable={false} className="block h-auto w-full select-none" />
              <span
                className="pointer-events-none absolute h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-primary-500/70 shadow-[0_0_0_2px_rgba(15,23,42,0.45)]"
                style={{ left: `${x}%`, top: `${y}%` }}
              />
            </div>
            <div className="flex items-start gap-4">
              <Crop src={still} x={x} y={y} className="aspect-video w-44" label="على الحاسوب" />
              <Crop src={phoneStill} x={x} y={y} className="aspect-[9/16] w-24" label="على الجوال" />
            </div>
          </div>
        </Field>
      ) : (
        isVideo && <p className="text-xs text-slate-500">أضف صورة غلاف لتتمكن من ضبط نقطة التركيز ومعاينة القص.</p>
      )}
    </div>
  );
}
