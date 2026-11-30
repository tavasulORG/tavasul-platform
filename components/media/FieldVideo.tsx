"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Play } from "lucide-react";
import type { MediaVideo } from "@/types";
import { useLanguage } from "@/context/LanguageContext";
import { VideoCover, VideoViewer } from "./VideoViewer";
import { MediaHeading, fadeUp, pick, stagger, useMediaCenter, viewportOnce } from "./shared";

/*
 * "From the field": a media-center video shown outside /media, inside the sector or on the
 * project it was linked to in the admin (المركز الإعلامي > الفيديوهات). Both blocks render
 * nothing while no video is linked. They animate on their own because the media center loads
 * after the page, when the section around them has usually finished its entrance.
 */

/** The first media-center video that carries the given link. */
function useLinkedVideo(matches: (video: MediaVideo) => boolean): MediaVideo | undefined {
  const { videos } = useMediaCenter();
  return videos.find((video) => video.url && matches(video));
}

const playBadge = "absolute inset-0 m-auto flex items-center justify-center rounded-full bg-white text-primary-600 shadow-lg transition-transform duration-300 group-hover:scale-110";

/** Compact row for a sector's section on /sectors: small cover, label, title and a line of text. */
export function SectorFieldVideo({ sectorSlug }: { sectorSlug: string }) {
  const { language, t } = useLanguage();
  const video = useLinkedVideo((item) => item.sectorSlug === sectorSlug);
  const [open, setOpen] = useState(false);
  if (!video) return null;

  const title = pick(video.title, language);
  const description = pick(video.description, language);

  return (
    <motion.div initial="hidden" whileInView="visible" viewport={viewportOnce} variants={fadeUp}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`${t("mediaPlay")}: ${title}`}
        className="group flex w-full items-center gap-4 rounded-2xl border border-slate-200 bg-white p-3 text-start transition-colors hover:border-primary-500"
      >
        <span className="relative block aspect-video w-32 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-primary-700 to-slate-900 sm:w-44">
          <VideoCover video={video} sizes="176px" />
          <span className="absolute inset-0 bg-slate-950/25" />
          <span className={`${playBadge} h-10 w-10`}>
            <Play className="h-4 w-4 fill-current" />
          </span>
        </span>
        <span className="block min-w-0 space-y-1">
          <span className="block text-[11px] font-bold text-primary-600">{t("mediaFieldVideo")}</span>
          <span className="block text-sm font-bold leading-snug text-slate-900">{title}</span>
          {/* No `block` here: it would override the display that line-clamp needs. */}
          {description && <span className="line-clamp-2 text-xs leading-relaxed text-slate-500">{description}</span>}
        </span>
      </button>
      <VideoViewer video={open ? video : null} onClose={() => setOpen(false)} />
    </motion.div>
  );
}

/** Full-width block for a project page: heading, 16:9 cover with a play button, title and text beneath. */
export function ProjectFieldVideo({ projectSlug }: { projectSlug: string }) {
  const { language, t } = useLanguage();
  const video = useLinkedVideo((item) => item.projectSlug === projectSlug);
  const [open, setOpen] = useState(false);
  if (!video) return null;

  const title = pick(video.title, language);
  const description = pick(video.description, language);

  return (
    <motion.div initial="hidden" whileInView="visible" viewport={viewportOnce} variants={stagger} className="space-y-6">
      <motion.div variants={fadeUp}>
        <MediaHeading title={t("mediaFieldVideo")} />
      </motion.div>
      <motion.div variants={fadeUp}>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`${t("mediaPlay")}: ${title}`}
          className="group block w-full overflow-hidden rounded-2xl bg-slate-950 text-start"
        >
          <span className="relative block aspect-video w-full overflow-hidden bg-gradient-to-br from-primary-700 to-slate-900">
            <VideoCover video={video} sizes="(max-width: 1024px) 100vw, 800px" />
            <span className="absolute inset-0 bg-slate-950/25 transition-colors group-hover:bg-slate-950/10" />
            <span className={`${playBadge} h-16 w-16 sm:h-20 sm:w-20`}>
              <Play className="h-7 w-7 fill-current" />
            </span>
          </span>
          <span className="block space-y-1 p-5">
            <span className="block text-sm font-bold leading-snug text-white sm:text-base">{title}</span>
            {description && <span className="block text-xs leading-[1.8] text-slate-300 sm:text-sm">{description}</span>}
          </span>
        </button>
      </motion.div>
      <VideoViewer video={open ? video : null} onClose={() => setOpen(false)} />
    </motion.div>
  );
}
