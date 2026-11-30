"use client";

import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import clsx from "clsx";
import type { Language, LocalizedString } from "@/types";
import { useContent } from "@/context/ContentContext";
import { useLanguage } from "@/context/LanguageContext";

export { EASE, fadeUp, stagger, viewportOnce } from "@/components/about/shared";
export { SectorsHeading as MediaHeading, numberFormat } from "@/components/sectors/shared";
export { formatDate } from "@/components/projects/shared";

/** The text in the visitor's language, falling back to Arabic and then any other language. */
export function pick(value: LocalizedString | undefined, language: Language): string {
  if (!value) return "";
  return (value[language] || value.ar || value.en || value.tr || "").trim();
}

/** The media center's content; the first page that needs it triggers the (single) database load. */
export function useMediaCenter() {
  const { media, ensureMedia } = useContent();
  useEffect(() => {
    ensureMedia();
  }, [ensureMedia]);
  return media;
}

/** The video id from a watch, share, embed or shorts link (or a bare 11-character id); "" if none. */
export function youtubeId(url: string): string {
  const value = url.trim();
  if (/^[\w-]{11}$/.test(value)) return value;
  try {
    const link = new URL(value);
    if (link.hostname.endsWith("youtu.be")) return link.pathname.slice(1).split("/")[0] ?? "";
    const param = link.searchParams.get("v");
    if (param) return param;
    return link.pathname.match(/\/(?:embed|shorts|live|v)\/([\w-]{11})/)?.[1] ?? "";
  } catch {
    return "";
  }
}

export const youtubeThumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

interface DialogProps {
  open: boolean;
  onClose: () => void;
  /** Accessible name of the dialog. */
  label: string;
  children: ReactNode;
  className?: string;
  /** Extra key handling (arrow keys in the photo viewer). Escape always closes. */
  onKey?: (event: KeyboardEvent) => void;
  /** Puts the close button in a row above the panel instead of over its corner (a video's own picture stays uncovered). */
  closeOutside?: boolean;
}

/** Full-screen overlay with a centred panel: Escape or a click outside closes it, and the page behind does not scroll. */
export function Dialog({ open, onClose, label, children, className, onKey, closeOutside }: DialogProps) {
  const { t } = useLanguage();

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      else onKey?.(event);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose, onKey]);

  if (!open) return null;

  // Rendered into <body>: inside the page it would inherit the spacing (space-y-*) and the stacking of its section.
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={label} className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6">
      <button type="button" aria-label={t("close")} onClick={onClose} className="absolute inset-0 cursor-default bg-slate-950/85 animate-fadeIn" />
      <div className={clsx("relative z-10 max-h-full w-full animate-scaleIn", closeOutside && "flex flex-col gap-2", className)}>
        <button
          type="button"
          onClick={onClose}
          aria-label={t("close")}
          className={clsx(
            "flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-900 shadow-lg transition-colors hover:bg-primary-50",
            closeOutside ? "shrink-0 self-end" : "absolute end-3 top-3 z-20"
          )}
        >
          <X className="h-4 w-4" />
        </button>
        {/* With the button in its own row, a panel taller than the screen scrolls instead of pushing the button out of view. */}
        {closeOutside ? <div className="min-h-0 overflow-y-auto rounded-2xl">{children}</div> : children}
      </div>
    </div>,
    document.body
  );
}

/** One band of the page: a bounded column with the vertical rhythm every section shares. */
export function SectionShell({ id, tone = "white", children }: { id: string; tone?: "white" | "mist" | "dark"; children: ReactNode }) {
  return (
    <section id={id} className={clsx("scroll-mt-32 py-16 sm:py-24", tone === "dark" ? "bg-slate-950 text-white" : tone === "mist" ? "bg-slate-50" : "bg-white")}>
      <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">{children}</div>
    </section>
  );
}

/** Shown in a section that has nothing in it yet. */
export function EmptySection({ icon: Icon, dark }: { icon: React.ComponentType<{ className?: string }>; dark?: boolean }) {
  const { t } = useLanguage();
  return (
    <div
      className={clsx(
        "rounded-2xl border border-dashed p-10 text-center text-sm",
        dark ? "border-white/20 bg-white/5 text-slate-300" : "border-slate-300 bg-white/70 text-slate-500"
      )}
    >
      <Icon className={clsx("mx-auto mb-3 h-8 w-8", dark ? "text-slate-500" : "text-slate-300")} />
      {t("mediaEmpty")}
    </div>
  );
}
