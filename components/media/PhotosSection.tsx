"use client";

import { useCallback, useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Images, ZoomIn } from "lucide-react";
import clsx from "clsx";
import { useLanguage } from "@/context/LanguageContext";
import { SafeImage } from "@/components/ui/SafeImage";
import { Dialog, EmptySection, MediaHeading, SectionShell, fadeUp, pick, useMediaCenter, viewportOnce } from "./shared";

const PAGE_SIZE = 11;

/** Photo mosaic (every seventh picture is large) with a viewer that steps through all of them. */
export function PhotosSection() {
  const { language, t, dir } = useLanguage();
  const media = useMediaCenter();
  const photos = media.photos.filter((photo) => photo.image);
  const [shown, setShown] = useState(PAGE_SIZE);
  const [open, setOpen] = useState<number | null>(null);
  const isRtl = dir === "rtl";

  const step = useCallback(
    (delta: number) => setOpen((current) => (current === null ? null : (current + delta + photos.length) % photos.length)),
    [photos.length]
  );

  // Next is on the left in Arabic, so the arrow keys follow the reading direction.
  const onKey = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") step(isRtl ? -1 : 1);
      if (event.key === "ArrowLeft") step(isRtl ? 1 : -1);
    },
    [step, isRtl]
  );

  const current = open === null ? null : photos[open];
  const currentCaption = current ? pick(current.caption, language) : "";

  return (
    <SectionShell id="photos">
      <motion.div initial="hidden" whileInView="visible" viewport={viewportOnce} variants={fadeUp}>
        <MediaHeading eyebrow={t("mediaHeroTitle")} title={t("mediaPhotosTitle")} description={t("mediaPhotosDesc")} />
      </motion.div>

      {photos.length === 0 ? (
        <EmptySection icon={Images} />
      ) : (
        <>
          <ul className="grid auto-rows-[150px] grid-flow-dense grid-cols-2 gap-3 sm:auto-rows-[190px] md:grid-cols-3 lg:grid-cols-4">
            {photos.slice(0, shown).map((photo, index) => {
              const caption = pick(photo.caption, language);
              return (
                <li key={photo.id} className={clsx(index % 7 === 0 && "col-span-2 row-span-2")}>
                  <button
                    type="button"
                    onClick={() => setOpen(index)}
                    aria-label={caption || t("mediaView")}
                    className="group relative block h-full w-full overflow-hidden rounded-2xl bg-slate-200"
                  >
                    <SafeImage
                      src={photo.image}
                      alt={caption}
                      fill
                      sizes={index % 7 === 0 ? "(max-width: 768px) 100vw, 50vw" : "(max-width: 768px) 50vw, 25vw"}
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100" />
                    <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3 text-start text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                      <span className="line-clamp-2 text-xs font-bold leading-snug">{caption}</span>
                      <ZoomIn className="h-4 w-4 shrink-0" />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {shown < photos.length && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setShown((n) => n + PAGE_SIZE)}
                className="rounded-full border-2 border-slate-900 px-7 py-3 text-xs font-bold text-slate-900 transition-colors hover:bg-slate-900 hover:text-white"
              >
                {t("mediaShowMore")}
              </button>
            </div>
          )}
        </>
      )}

      <Dialog open={current !== null} onClose={() => setOpen(null)} label={currentCaption || t("mediaPhotosTitle")} className="max-w-5xl" onKey={onKey}>
        {current && (
          <figure className="overflow-hidden rounded-2xl bg-slate-950">
            <div className="relative h-[68vh] sm:h-[74vh]">
              <SafeImage src={current.image} alt={currentCaption} fill sizes="100vw" className="object-contain" />
              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label={t("mediaPrev")}
                    className="absolute start-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-lg transition-colors hover:bg-white"
                  >
                    <ChevronLeft className="h-5 w-5 rtl:rotate-180" />
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label={t("mediaNext")}
                    className="absolute end-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-lg transition-colors hover:bg-white"
                  >
                    <ChevronRight className="h-5 w-5 rtl:rotate-180" />
                  </button>
                </>
              )}
            </div>
            <figcaption className="flex items-center justify-between gap-4 px-5 py-3 text-sm text-slate-200">
              <span className="leading-snug">{currentCaption}</span>
              <bdi dir="ltr" className="shrink-0 font-latin text-xs text-slate-400">
                {(open ?? 0) + 1} / {photos.length}
              </bdi>
            </figcaption>
          </figure>
        )}
      </Dialog>
    </SectionShell>
  );
}
