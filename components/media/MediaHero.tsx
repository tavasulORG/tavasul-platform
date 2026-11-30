"use client";

import { motion } from "framer-motion";
import { BookOpen, Clapperboard, FileText, Images, Megaphone, Quote, type LucideIcon } from "lucide-react";
import clsx from "clsx";
import type { MediaCenterContent } from "@/types";
import type { translations } from "@/data/translations";
import { useLanguage } from "@/context/LanguageContext";
import { SafeImage } from "@/components/ui/SafeImage";
import { fadeUp, stagger, useMediaCenter, youtubeId, youtubeThumb } from "./shared";

type TextKey = keyof typeof translations.ar;

export interface MediaSectionInfo {
  id: "reports" | "publications" | "photos" | "videos" | "stories";
  icon: LucideIcon;
  titleKey: TextKey;
  descKey: TextKey;
  count: (media: MediaCenterContent) => number;
}

/** The five windows of the media center, in the order they appear on the page. */
export const MEDIA_SECTIONS: MediaSectionInfo[] = [
  { id: "reports", icon: FileText, titleKey: "mediaReportsTitle", descKey: "mediaReportsDesc", count: (m) => m.reports.length },
  { id: "publications", icon: BookOpen, titleKey: "mediaPublicationsTitle", descKey: "mediaPublicationsDesc", count: (m) => m.publications.length },
  { id: "photos", icon: Images, titleKey: "mediaPhotosTitle", descKey: "mediaPhotosDesc", count: (m) => m.photos.length },
  { id: "videos", icon: Clapperboard, titleKey: "mediaVideosTitle", descKey: "mediaVideosDesc", count: (m) => m.videos.length },
  { id: "stories", icon: Quote, titleKey: "mediaStoriesTitle", descKey: "mediaStoriesDesc", count: (m) => m.stories.length },
];

function CollageTile({ src, className }: { src?: string; className: string }) {
  return (
    <div className={clsx("relative overflow-hidden rounded-2xl bg-primary-500/15 ring-1 ring-white/10", className)}>
      {src ? (
        <SafeImage src={src} alt="" fill sizes="(max-width: 1024px) 60vw, 30vw" className="object-cover" />
      ) : (
        <Images className="absolute inset-0 m-auto h-8 w-8 text-white/20" />
      )}
    </div>
  );
}

/** Dark cover: title and intro, a collage of pictures from the content, and the five windows as links to their sections. */
export function MediaHero() {
  const { t } = useLanguage();
  const media = useMediaCenter();

  const pictures = Array.from(
    new Set(
      [
        ...media.stories.map((story) => story.image),
        ...media.photos.map((photo) => photo.image),
        ...media.videos.map((video) => video.cover || (video.kind === "youtube" && youtubeId(video.url) ? youtubeThumb(youtubeId(video.url)) : "")),
      ].filter(Boolean)
    )
  ).slice(0, 3);

  return (
    <section className="relative overflow-hidden bg-slate-950 text-white">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_80%_at_100%_0%,rgba(0,163,224,0.22),transparent_70%)] rtl:bg-[radial-gradient(ellipse_60%_80%_at_0%_0%,rgba(0,163,224,0.22),transparent_70%)]" />

      <div className="relative mx-auto max-w-7xl px-4 pb-14 pt-20 sm:px-6 sm:pb-20 sm:pt-24 lg:px-8">
        <motion.div initial="hidden" animate="visible" variants={stagger} className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="space-y-5 lg:col-span-6">
            <motion.span
              variants={fadeUp}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-[11px] font-bold sm:text-xs"
            >
              <Megaphone className="h-3.5 w-3.5 text-primary-300" />
              {t("mediaHeroEyebrow")}
            </motion.span>
            <motion.h1 variants={fadeUp} className="text-balance font-brand text-4xl font-black sm:text-5xl lg:text-6xl">
              {t("mediaHeroTitle")}
            </motion.h1>
            <motion.p variants={fadeUp} className="max-w-xl text-sm leading-[1.9] text-slate-300 sm:text-base lg:text-lg">
              {t("mediaHeroSubtitle")}
            </motion.p>
          </div>

          <motion.div variants={fadeUp} className="lg:col-span-6">
            <div className="grid h-[260px] grid-cols-5 grid-rows-2 gap-3 sm:h-[340px]">
              <CollageTile src={pictures[0]} className="col-span-3 row-span-2" />
              <CollageTile src={pictures[1]} className="col-span-2" />
              <CollageTile src={pictures[2]} className="col-span-2" />
            </div>
          </motion.div>
        </motion.div>

        <motion.ul initial="hidden" animate="visible" variants={stagger} className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {MEDIA_SECTIONS.map(({ id, icon: Icon, titleKey, count }) => (
            <motion.li key={id} variants={fadeUp}>
              <a
                href={`#${id}`}
                className="group flex h-full flex-col gap-3 rounded-2xl border border-white/15 bg-white/5 p-4 transition-colors hover:border-primary-400/60 hover:bg-white/10"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-500/20 text-primary-200 transition-colors group-hover:bg-primary-500 group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="space-y-0.5">
                  <span className="block text-sm font-extrabold">{t(titleKey)}</span>
                  <span className="block text-[11px] text-slate-300">
                    <bdi dir="ltr" className="font-latin font-bold text-white">
                      {count(media)}
                    </bdi>{" "}
                    {t("mediaItemsCount")}
                  </span>
                </span>
              </a>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
