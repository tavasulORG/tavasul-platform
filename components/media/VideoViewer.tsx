"use client";

import { useState } from "react";
import type { MediaVideo } from "@/types";
import { useLanguage } from "@/context/LanguageContext";
import { assetUrl } from "@/lib/assets";
import { SafeImage } from "@/components/ui/SafeImage";
import { Dialog, pick, youtubeId, youtubeThumb } from "./shared";

/**
 * The picture of a video inside a positioned box: its own cover, else YouTube's thumbnail,
 * else nothing (the box's own background shows). It zooms slightly when a `group` parent is hovered.
 */
export function VideoCover({ video, sizes }: { video: MediaVideo; sizes: string }) {
  const [failed, setFailed] = useState(false);

  if (video.cover) {
    return <SafeImage src={video.cover} alt="" fill sizes={sizes} className="object-cover transition-transform duration-500 group-hover:scale-105" />;
  }

  const id = video.kind === "youtube" ? youtubeId(video.url) : "";
  if (!id || failed) return null;
  return (
    // YouTube's own thumbnail; if the network cannot reach it the box's background stays.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={youtubeThumb(id)}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
    />
  );
}

function VideoPlayer({ video }: { video: MediaVideo }) {
  if (video.kind === "youtube") {
    const id = youtubeId(video.url);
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

/** The viewer a video plays in; pass `null` to keep it closed. Nothing of the video loads before it opens. */
export function VideoViewer({ video, onClose }: { video: MediaVideo | null; onClose: () => void }) {
  const { language, t } = useLanguage();

  return (
    // The width also follows the viewport height, so the 16:9 player, its text and the close button fit a phone held sideways.
    <Dialog
      open={video !== null}
      onClose={onClose}
      label={video ? pick(video.title, language) : t("mediaVideosTitle")}
      className="max-w-[min(56rem,calc((100dvh_-_13rem)*16/9))]"
      closeOutside
    >
      {video && (
        <div className="overflow-hidden rounded-2xl bg-slate-950">
          <VideoPlayer video={video} />
          <div className="space-y-1 p-5">
            <h3 className="text-sm font-bold text-white sm:text-base">{pick(video.title, language)}</h3>
            {pick(video.description, language) && <p className="text-xs leading-[1.8] text-slate-300 sm:text-sm">{pick(video.description, language)}</p>}
          </div>
        </div>
      )}
    </Dialog>
  );
}
