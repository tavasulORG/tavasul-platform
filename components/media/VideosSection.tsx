"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Clapperboard, Play } from "lucide-react";
import clsx from "clsx";
import type { MediaVideo } from "@/types";
import { useLanguage } from "@/context/LanguageContext";
import { assetUrl } from "@/lib/assets";
import { SafeImage } from "@/components/ui/SafeImage";
import { Dialog, EmptySection, MediaHeading, SectionShell, fadeUp, formatDate, pick, stagger, useMediaCenter, viewportOnce, youtubeId, youtubeThumb } from "./shared";

/** The picture shown for a video: its own cover, else YouTube's thumbnail, else nothing (a branded tile shows). */
function coverOf(video: MediaVideo): string {
  if (video.cover) return video.cover;
  if (video.kind === "youtube") {
    const id = youtubeId(video.url);
    return id ? youtubeThumb(id) : "";
  }
  return "";
}

function VideoCard({ video, featured, onPlay }: { video: MediaVideo; featured: boolean; onPlay: () => void }) {
  const { language, t } = useLanguage();
  const [coverFailed, setCoverFailed] = useState(false);
  const title = pick(video.title, language);
  const cover = coverOf(video);
  const showCover = cover && !coverFailed;

  return (
    <motion.li variants={fadeUp} className={clsx(featured && "lg:col-span-2 lg:row-span-2")}>
      <button
        type="button"
        onClick={onPlay}
        aria-label={`${t("mediaPlay")}: ${title}`}
        className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/5 text-start transition-colors hover:border-primary-400/60"
      >
        <span className={clsx("relative block w-full overflow-hidden bg-gradient-to-br from-primary-700 to-slate-900", featured ? "aspect-video lg:flex-1" : "aspect-video")}>
          {showCover &&
            (video.cover ? (
              <SafeImage src={video.cover} alt="" fill sizes={featured ? "(max-width: 1024px) 100vw, 66vw" : "(max-width: 1024px) 100vw, 33vw"} className="object-cover transition-transform duration-500 group-hover:scale-105" />
            ) : (
              // YouTube's own thumbnail; if the network cannot reach it the branded tile stays.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={cover} alt="" loading="lazy" onError={() => setCoverFailed(true)} className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
            ))}
          <span className="absolute inset-0 bg-slate-950/25 transition-colors group-hover:bg-slate-950/10" />
          <span
            className={clsx(
              "absolute inset-0 m-auto flex items-center justify-center rounded-full bg-white text-primary-600 shadow-xl transition-transform duration-300 group-hover:scale-110",
              featured ? "h-16 w-16 sm:h-20 sm:w-20" : "h-12 w-12"
            )}
          >
            <Play className={clsx("fill-current", featured ? "h-7 w-7" : "h-5 w-5")} />
          </span>
        </span>
        <span className="block space-y-1 p-4">
          <span className={clsx("block font-bold leading-snug text-white", featured ? "text-base sm:text-lg" : "text-sm")}>{title}</span>
          {video.date && (
            <span className="block text-[11px] text-slate-400">
              <bdi dir="ltr" className="font-latin">
                {formatDate(video.date, language)}
              </bdi>
            </span>
          )}
        </span>
      </button>
    </motion.li>
  );
}

function VideoPlayer({ video }: { video: MediaVideo }) {
  const id = video.kind === "youtube" ? youtubeId(video.url) : "";
  if (video.kind === "youtube") {
    if (!id) return <p className="p-10 text-center text-sm text-slate-300">{video.url}</p>;
    return (
      <iframe
        className="aspect-video w-full"
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
        title={video.url}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
      />
    );
  }
  return <video className="aspect-video w-full bg-black" src={assetUrl(video.url)} controls autoPlay playsInline />;
}

/** Featured video large, the rest beside and below it; a click plays the video in a viewer. */
export function VideosSection() {
  const { language, t } = useLanguage();
  const { videos: all } = useMediaCenter();
  const videos = all.filter((video) => video.url);
  const [playing, setPlaying] = useState<MediaVideo | null>(null);

  return (
    <SectionShell id="videos" tone="dark">
      <motion.div initial="hidden" whileInView="visible" viewport={viewportOnce} variants={fadeUp}>
        <MediaHeading tone="light" eyebrow={t("mediaHeroTitle")} title={t("mediaVideosTitle")} description={t("mediaVideosDesc")} />
      </motion.div>

      {videos.length === 0 ? (
        <EmptySection icon={Clapperboard} dark />
      ) : (
        <motion.ul initial="hidden" whileInView="visible" viewport={viewportOnce} variants={stagger} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((video, index) => (
            <VideoCard key={video.id} video={video} featured={index === 0 && videos.length > 1} onPlay={() => setPlaying(video)} />
          ))}
        </motion.ul>
      )}

      {/* The width also follows the viewport height, so the 16:9 player, its text and the close button fit a phone held sideways. */}
      <Dialog
        open={playing !== null}
        onClose={() => setPlaying(null)}
        label={playing ? pick(playing.title, language) : t("mediaVideosTitle")}
        className="max-w-[min(56rem,calc((100dvh_-_13rem)*16/9))]"
        closeOutside
      >
        {playing && (
          <div className="overflow-hidden rounded-2xl bg-slate-950">
            <VideoPlayer video={playing} />
            <div className="space-y-1 p-5">
              <h3 className="text-sm font-bold text-white sm:text-base">{pick(playing.title, language)}</h3>
              {pick(playing.description, language) && <p className="text-xs leading-[1.8] text-slate-300 sm:text-sm">{pick(playing.description, language)}</p>}
            </div>
          </div>
        )}
      </Dialog>
    </SectionShell>
  );
}
