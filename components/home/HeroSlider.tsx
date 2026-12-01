"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { getImageProps } from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import clsx from "clsx";
import { ArrowRight, ChevronLeft, ChevronRight, Play } from "lucide-react";
import type { HeroSlide, HomeContent, LocalizedString, MediaVideo, SiteSettings } from "@/types";
import { VideoViewer } from "@/components/media/VideoViewer";
import { useContent } from "@/context/ContentContext";
import { useLanguage } from "@/context/LanguageContext";
import { assetUrl } from "@/lib/assets";
import { canOptimize } from "@/lib/images";

/* ----------------------------------------------------------------------------
 * Opening section of the home page: a slider whose slides are photos or videos.
 * The slides, their order and their texts come from the admin (Home page). With no
 * slide configured it shows the opening video and poster from the site settings,
 * exactly as before.
 *
 * A video slide either loops muted behind the text, or (playOnClick) shows its poster
 * with a play button and plays with sound in a viewer once pressed. A slide can also
 * be one big link (linkSlide), and a photo can be shown whole on white (contain): the
 * two together make a partner's logo that opens the partner's site.
 * ------------------------------------------------------------------------- */

const SLIDE_MS = 6500;
/** A video normally advances the slider when it ends; this only covers a video that never finishes. */
const VIDEO_FAILSAFE_MS = 45000;
const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EMPTY: LocalizedString = { ar: "", tr: "", en: "" };

/** The active slides that have media; otherwise one slide made from the settings' opening video (if any) and poster. */
export function resolveHeroSlides(home: HomeContent, settings: SiteSettings): HeroSlide[] {
  const configured = (home.heroSlides ?? []).filter((slide) => slide.active && slide.src.trim());
  if (configured.length > 0) return configured;

  const hasVideo = Boolean(settings.heroVideo?.trim());
  return [
    {
      id: "default",
      type: hasVideo ? "video" : "image",
      active: true,
      src: hasVideo ? settings.heroVideo : settings.heroPoster,
      mobileSrc: "",
      poster: settings.heroPoster,
      focusX: 50,
      focusY: 50,
      title: EMPTY,
      description: EMPTY,
      ctaLabel: EMPTY,
      ctaHref: "",
      playOnClick: false,
      linkSlide: false,
      contain: false,
    },
  ];
}

/** A play-on-click slide in the shape the media centre's viewer plays (an uploaded file or a YouTube link). */
function slideAsVideo(slide: HeroSlide): MediaVideo {
  return {
    id: slide.id,
    title: slide.title,
    description: slide.description,
    kind: /(^|\.)youtu(be\.com|\.be)\//i.test(slide.src.replace(/^https?:\/\//i, "")) ? "youtube" : "file",
    url: slide.src,
    cover: slide.poster,
    date: "",
    sectorSlug: "",
    projectSlug: "",
  };
}

function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", notify);
      return () => list.removeEventListener("change", notify);
    },
    () => window.matchMedia(query).matches,
    () => false
  );
}

/** Data Saver or a 2G connection: show the still image instead of downloading a video. */
function useLiteConnection(): boolean {
  const [lite, setLite] = useState(false);
  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (connection && (connection.saveData || /(^|-)2g$/.test(connection.effectiveType ?? ""))) setLite(true);
  }, []);
  return lite;
}

/** True once the page has finished loading, so a heavy video never competes with the page itself. */
function usePageLoaded(): boolean {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (document.readyState === "complete") {
      setLoaded(true);
      return;
    }
    const done = () => setLoaded(true);
    window.addEventListener("load", done);
    const fallback = setTimeout(done, 4000);
    return () => {
      window.removeEventListener("load", done);
      clearTimeout(fallback);
    };
  }, []);
  return loaded;
}

/**
 * A photo with a phone version: <picture> picks the right file without downloading both.
 * It takes the address as stored, not the same-origin one of assetUrl: next/image fetches an
 * uploaded file from the storage itself, and cannot resolve the site's own forwarding route.
 */
function SlideImage({ src, mobileSrc, focus, priority }: { src: string; mobileSrc?: string; focus: string; priority?: boolean }) {
  const common = { alt: "", fill: true, sizes: "100vw", priority } as const;
  const desktop = getImageProps({ ...common, src, unoptimized: !canOptimize(src) });
  const mobileFile = mobileSrc || src;
  const mobile = getImageProps({ ...common, src: mobileFile, unoptimized: !canOptimize(mobileFile) });
  const { srcSet: desktopSet, ...image } = desktop.props;

  return (
    <picture>
      <source media="(max-width: 767px)" srcSet={mobile.props.srcSet ?? mobile.props.src} />
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
      <img {...image} srcSet={desktopSet} alt="" style={{ ...image.style, objectFit: "cover", objectPosition: focus }} />
    </picture>
  );
}

/** A logo or other graphic shown whole on white, clear of the strip at the foot that carries the controls. */
function SlideGraphic({ src, priority }: { src: string; priority?: boolean }) {
  const { props } = getImageProps({ alt: "", fill: true, sizes: "(max-width: 767px) 84vw, 60vw", priority, src, unoptimized: !canOptimize(src) });
  return (
    <div className="absolute inset-0 bg-white">
      <div className="absolute inset-x-[8%] bottom-[30%] top-[10%] md:inset-x-[20%] md:bottom-[28%] md:top-[12%]">
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img {...props} alt="" style={{ ...props.style, objectFit: "contain" }} />
      </div>
    </div>
  );
}

interface SlideVideoProps {
  src: string;
  active: boolean;
  loop: boolean;
  focus: string;
  onEnded: () => void;
  onError: () => void;
}

/** Muted autoplaying video above the poster; it keeps trying to play when a browser pauses it. */
function SlideVideo({ src, active, loop, focus, onEnded, onError }: SlideVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (!active) {
      video.pause();
      return;
    }

    let resumeTimer: ReturnType<typeof setTimeout> | undefined;
    const play = () => {
      if (document.hidden || !video.paused) return;
      video.muted = true;
      if (video.ended) video.currentTime = 0;
      void video.play().catch(() => {
        // Autoplay can be refused; the poster stays and a tap or the next event retries.
      });
    };
    const scheduleResume = () => {
      clearTimeout(resumeTimer);
      resumeTimer = setTimeout(play, 500);
    };

    video.defaultMuted = true;
    try {
      video.currentTime = 0;
    } catch {
      // Not seekable yet; it starts from the beginning anyway.
    }
    video.addEventListener("canplay", play);
    video.addEventListener("pause", scheduleResume);
    document.addEventListener("visibilitychange", play);
    document.addEventListener("pointerdown", play);
    window.addEventListener("pageshow", play);
    play();

    return () => {
      clearTimeout(resumeTimer);
      video.removeEventListener("canplay", play);
      video.removeEventListener("pause", scheduleResume);
      document.removeEventListener("visibilitychange", play);
      document.removeEventListener("pointerdown", play);
      window.removeEventListener("pageshow", play);
    };
  }, [active, src]);

  return (
    <video
      ref={ref}
      src={src}
      muted
      playsInline
      loop={loop}
      preload="auto"
      disablePictureInPicture
      aria-hidden="true"
      onPlaying={() => setPlaying(true)}
      onEnded={onEnded}
      onError={onError}
      style={{ objectPosition: focus }}
      className={clsx("absolute inset-0 h-full w-full object-cover transition-opacity duration-500", playing ? "opacity-100" : "opacity-0")}
    />
  );
}

function pick(value: LocalizedString, language: keyof LocalizedString): string {
  return (value[language] || value.ar || "").trim();
}

const CTA_CLASS =
  "inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white/20 hover:bg-white/30 text-white font-bold text-xs sm:text-sm border border-white/35 backdrop-blur-md transition-all shadow-md hover:border-white/55 focus:outline-none focus:ring-2 focus:ring-white/40";

export function HeroSlider() {
  const { language, t } = useLanguage();
  const { home, settings } = useContent();
  const slides = useMemo(() => resolveHeroSlides(home, settings), [home, settings]);
  const count = slides.length;

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visited, setVisited] = useState<Record<number, boolean>>({ 0: true });
  const [failed, setFailed] = useState<Record<string, boolean>>({});
  // The play-on-click slide whose video is open in the viewer; the slider waits while it plays.
  const [watching, setWatching] = useState<HeroSlide | null>(null);
  const closeViewer = useCallback(() => setWatching(null), []);
  const touchStart = useRef<number | null>(null);

  const isMobile = useMediaQuery("(max-width: 767px)");
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const lite = useLiteConnection();
  const pageLoaded = usePageLoaded();
  const showVideo = pageLoaded && !lite && !reducedMotion;
  const isRtl = language === "ar";

  const current = Math.min(index, count - 1);
  const slide = slides[current];

  const go = useCallback(
    (to: number) => {
      const next = ((to % count) + count) % count;
      setIndex(next);
      setVisited((v) => (v[next] ? v : { ...v, [next]: true }));
    },
    [count]
  );

  // Advance on a timer. A playing background video advances the slider itself when it ends;
  // a play-on-click slide counts as a photo until it is pressed, and then the slider waits.
  useEffect(() => {
    if (count <= 1 || paused || reducedMotion || watching) return;
    const playsVideo = slide.type === "video" && !slide.playOnClick && showVideo && !failed[slide.id];
    const timer = setTimeout(() => go(current + 1), playsVideo ? VIDEO_FAILSAFE_MS : SLIDE_MS);
    return () => clearTimeout(timer);
  }, [count, paused, reducedMotion, watching, current, slide, showVideo, failed, go]);

  const onTouchEnd = (clientX: number) => {
    if (touchStart.current === null || count <= 1) return;
    const dx = clientX - touchStart.current;
    touchStart.current = null;
    if (Math.abs(dx) < 50) return;
    // Next is on the left in Arabic, so dragging to the right moves forward there.
    go(current + ((isRtl ? dx > 0 : dx < 0) ? 1 : -1));
  };

  const customTitle = pick(slide.title, language);
  const customText = pick(slide.description, language);
  const customCta = pick(slide.ctaLabel, language);
  const hasCustomText = Boolean(customTitle || customText || customCta);
  // A graphic on white carries no text: white letters would sit on the white around it.
  const graphic = slide.type === "image" && slide.contain;
  const title = graphic ? "" : customTitle || (hasCustomText ? "" : t("heroTitle"));
  const description = graphic ? "" : customText || (hasCustomText ? "" : t("heroDescription"));
  const ctaLabel = graphic ? "" : customCta || (hasCustomText ? "" : t("exploreProjects"));
  const ctaHref = slide.ctaHref.trim() || "/projects";
  const ctaExternal = /^https?:\/\//i.test(ctaHref);
  const wholeLink = slide.linkSlide && Boolean(slide.ctaHref.trim());
  const playsOnClick = slide.type === "video" && slide.playOnClick && Boolean(slide.src.trim());
  const linkLabel = customTitle || t("heroOpenLink");

  return (
    <section
      className="relative overflow-hidden bg-slate-950 text-white"
      aria-roledescription={count > 1 ? "carousel" : undefined}
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setPaused(false)}
      // Keyboard focus pauses the slider so it does not move under the reader; a mouse click does not.
      onFocusCapture={(e) => e.target.matches(":focus-visible") && setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onTouchStart={(e) => {
        touchStart.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => onTouchEnd(e.changedTouches[0]?.clientX ?? 0)}
    >
      {/* Media: slides stacked and cross-faded. */}
      <div className="absolute inset-0 z-0">
        {slides.map((item, i) => {
          const active = i === current;
          const file = isMobile && item.mobileSrc ? item.mobileSrc : item.src;
          const focus = `${item.focusX}% ${item.focusY}%`;
          return (
            <div
              key={item.id}
              aria-hidden={!active}
              className={clsx("absolute inset-0 transition-opacity duration-700 ease-out", active ? "z-[1] opacity-100" : "z-0 opacity-0")}
            >
              {item.type === "image" ? (
                item.contain ? (
                  <SlideGraphic src={item.src} priority={i === 0} />
                ) : (
                  <SlideImage src={item.src} mobileSrc={item.mobileSrc} focus={focus} priority={i === 0} />
                )
              ) : (
                <>
                  {item.poster && <SlideImage src={item.poster} focus={focus} priority={i === 0} />}
                  {!item.playOnClick && showVideo && (active || visited[i]) && !failed[item.id] && (
                    <SlideVideo
                      src={assetUrl(file)}
                      active={active}
                      loop={count === 1}
                      focus={focus}
                      onEnded={() => active && go(i + 1)}
                      onError={() => setFailed((f) => ({ ...f, [item.id]: true }))}
                    />
                  )}
                </>
              )}
            </div>
          );
        })}

        {graphic ? (
          // Only a short fade at the foot, so the white controls show and the graphic stays clean.
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-1/4 bg-gradient-to-t from-slate-950/80 via-slate-950/40 to-transparent" />
        ) : (
          <>
            {/* Keeps the text readable over any photo. Phones: a taller fade behind the text block. */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-3/4 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-transparent md:hidden" />
            <div className="pointer-events-none absolute inset-0 z-[2] hidden md:block bg-[radial-gradient(ellipse_65%_80%_at_0%_100%,rgba(2,6,23,0.88)_0%,rgba(2,6,23,0.5)_42%,transparent_80%)] rtl:bg-[radial-gradient(ellipse_65%_80%_at_100%_100%,rgba(2,6,23,0.88)_0%,rgba(2,6,23,0.5)_42%,transparent_80%)]" />
          </>
        )}

        {/* A slide that is one big link: the layer above lets presses through to it (see below). */}
        {wholeLink &&
          (ctaExternal ? (
            <a href={ctaHref} target="_blank" rel="noopener noreferrer" aria-label={linkLabel} className="absolute inset-0 z-[3]" />
          ) : (
            <Link href={ctaHref} aria-label={linkLabel} className="absolute inset-0 z-[3]" />
          ))}

        {/* A video that plays when pressed: the poster stays, with the button in the middle. */}
        {playsOnClick && (
          <button
            type="button"
            onClick={() => setWatching(slide)}
            aria-label={title ? `${t("heroPlayVideo")}: ${title}` : t("heroPlayVideo")}
            className="absolute left-1/2 top-[40%] z-[4] flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-primary-700 shadow-2xl ring-8 ring-white/25 transition hover:scale-105 hover:bg-white focus:outline-none focus-visible:ring-primary-300 sm:h-24 sm:w-24"
          >
            <Play className="h-8 w-8 translate-x-0.5 fill-current sm:h-10 sm:w-10" />
          </button>
        )}
      </div>

      {/* The text layer covers the whole slide. It lets presses through to the play button and the
          slide link underneath, and takes them back on its own text, button and controls. */}
      <div className="pointer-events-none relative z-10 mx-auto flex min-h-[min(700px,calc(100svh_-_7.25rem))] max-w-7xl items-end px-4 pb-10 pt-10 sm:min-h-[560px] sm:px-6 sm:pb-14 lg:min-h-[660px] lg:px-8 lg:pb-16">
        <div className="w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: EASE_OUT }}
              className={clsx("max-w-xl space-y-3.5", !wholeLink && "pointer-events-auto")}
            >
              {title && (
                <h1 className="font-brand text-balance text-2xl font-black leading-[1.5] text-white drop-shadow-[0_2px_14px_rgba(0,0,0,0.85)] sm:text-3xl lg:text-[2.5rem] lg:leading-[1.4]">
                  {title}
                </h1>
              )}
              {description && (
                <p className="max-w-lg text-sm font-medium leading-[1.8] text-slate-100 drop-shadow-[0_1px_5px_rgba(0,0,0,0.85)] sm:text-base">
                  {description}
                </p>
              )}
              {ctaLabel && (
                <div className="pointer-events-auto w-fit pt-1">
                  {ctaExternal ? (
                    <a href={ctaHref} target="_blank" rel="noopener noreferrer" className={CTA_CLASS}>
                      <span>{ctaLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                    </a>
                  ) : (
                    <Link href={ctaHref} className={CTA_CLASS}>
                      <span>{ctaLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                    </Link>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {count > 1 && (
            <div className="pointer-events-auto mt-6 flex w-fit items-center gap-3">
              <button
                type="button"
                onClick={() => go(current - 1)}
                aria-label={t("heroSliderPrev")}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/35 bg-white/15 text-white backdrop-blur-sm transition-colors hover:bg-white/30"
              >
                <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
              </button>
              <ol className="flex items-center gap-1.5">
                {slides.map((item, i) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => go(i)}
                      aria-label={`${t("heroSliderGoto")} ${i + 1}`}
                      aria-current={i === current}
                      className={clsx(
                        "block h-2 rounded-full transition-all duration-300",
                        i === current ? "w-7 bg-white" : "w-2 bg-white/50 hover:bg-white/80"
                      )}
                    />
                  </li>
                ))}
              </ol>
              <button
                type="button"
                onClick={() => go(current + 1)}
                aria-label={t("heroSliderNext")}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/35 bg-white/15 text-white backdrop-blur-sm transition-colors hover:bg-white/30"
              >
                <ChevronRight className="h-4 w-4 rtl:rotate-180" />
              </button>
            </div>
          )}
        </div>
      </div>

      <VideoViewer video={watching ? slideAsVideo(watching) : null} onClose={closeViewer} />
    </section>
  );
}
