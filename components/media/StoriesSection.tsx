"use client";

import { useState } from "react";
import { PageLink } from "@/components/ui/PageLink";
import { motion } from "framer-motion";
import { ArrowRight, CalendarDays, MapPin, Quote } from "lucide-react";
import type { MediaStory } from "@/types";
import { useLanguage } from "@/context/LanguageContext";
import { useDonation } from "@/context/DonationContext";
import { SafeImage } from "@/components/ui/SafeImage";
import { Dialog, EmptySection, MediaHeading, SectionShell, fadeUp, formatDate, pick, stagger, useMediaCenter, viewportOnce } from "./shared";

function Meta({ story }: { story: MediaStory }) {
  const { language } = useLanguage();
  const place = pick(story.location, language);
  if (!place && !story.date) return null;
  return (
    <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-slate-600">
      {place && (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1">
          <MapPin className="h-3.5 w-3.5 text-primary-600" />
          {place}
        </span>
      )}
      {story.date && (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1">
          <CalendarDays className="h-3.5 w-3.5 text-primary-600" />
          <bdi dir="ltr" className="font-latin">
            {formatDate(story.date, language)}
          </bdi>
        </span>
      )}
    </div>
  );
}

function ReadButton({ onClick, className }: { onClick: () => void; className?: string }) {
  const { t } = useLanguage();
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-full bg-primary-500 px-6 py-3 text-xs font-black text-white transition-colors hover:bg-primary-600 ${className ?? ""}`}
    >
      {t("mediaReadStory")}
      <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
    </button>
  );
}

/** The first story across the full width, the others as cards; "read the story" opens the full text. */
export function StoriesSection() {
  const { language, t } = useLanguage();
  const { projects } = useDonation();
  const { stories: all } = useMediaCenter();
  const stories = all.filter((story) => story.title.ar || story.title.en || story.title.tr);
  const [open, setOpen] = useState<MediaStory | null>(null);
  const [featured, ...rest] = stories;
  const project = open ? projects.find((p) => p.slug === open.projectSlug) : undefined;
  const openBody = open ? pick(open.body, language) || pick(open.excerpt, language) : "";

  return (
    <SectionShell id="stories">
      <motion.div initial="hidden" whileInView="visible" viewport={viewportOnce} variants={fadeUp}>
        <MediaHeading eyebrow={t("mediaHeroTitle")} title={t("mediaStoriesTitle")} description={t("mediaStoriesDesc")} />
      </motion.div>

      {!featured ? (
        <EmptySection icon={Quote} />
      ) : (
        <motion.div initial="hidden" whileInView="visible" viewport={viewportOnce} variants={stagger} className="space-y-6">
          <motion.article variants={fadeUp} className="grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-brand-soft lg:grid-cols-2">
            <div className="relative aspect-[16/11] bg-slate-200 lg:aspect-auto lg:min-h-[380px]">
              {featured.image && <SafeImage src={featured.image} alt="" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />}
            </div>
            <div className="flex flex-col justify-center gap-4 p-6 sm:p-10">
              <Meta story={featured} />
              <h3 className="font-brand text-xl font-extrabold leading-snug text-slate-900 sm:text-2xl lg:text-3xl">{pick(featured.title, language)}</h3>
              <p className="line-clamp-5 text-sm leading-[1.9] text-slate-600">{pick(featured.excerpt, language)}</p>
              <ReadButton onClick={() => setOpen(featured)} className="self-start" />
            </div>
          </motion.article>

          {rest.length > 0 && (
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((story) => (
                <motion.li key={story.id} variants={fadeUp}>
                  <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-colors hover:border-primary-300">
                    <div className="relative aspect-[16/10] bg-slate-200">
                      {story.image && (
                        <SafeImage src={story.image} alt="" fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                      )}
                    </div>
                    <div className="flex flex-1 flex-col gap-3 p-5">
                      <Meta story={story} />
                      <h3 className="text-base font-bold leading-snug text-slate-900">{pick(story.title, language)}</h3>
                      <p className="line-clamp-3 text-xs leading-[1.9] text-slate-500">{pick(story.excerpt, language)}</p>
                      <button
                        type="button"
                        onClick={() => setOpen(story)}
                        className="mt-auto inline-flex items-center gap-1.5 self-start text-xs font-bold text-primary-700 transition-colors hover:text-primary-800"
                      >
                        {t("mediaReadStory")}
                        <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                      </button>
                    </div>
                  </article>
                </motion.li>
              ))}
            </ul>
          )}
        </motion.div>
      )}

      <Dialog open={open !== null} onClose={() => setOpen(null)} label={open ? pick(open.title, language) : t("mediaStoriesTitle")} className="max-w-3xl">
        {open && (
          <article className="max-h-[88vh] overflow-y-auto rounded-2xl bg-white">
            {open.image && (
              <div className="relative aspect-[16/9] bg-slate-200">
                <SafeImage src={open.image} alt="" fill sizes="(max-width: 768px) 100vw, 768px" className="object-cover" />
              </div>
            )}
            <div className="space-y-4 p-6 sm:p-8">
              <Meta story={open} />
              <h2 className="font-brand text-xl font-extrabold leading-snug text-slate-900 sm:text-2xl">{pick(open.title, language)}</h2>
              <p className="whitespace-pre-line text-sm leading-[2] text-slate-700 sm:text-base">{openBody}</p>
              {project && (
                <PageLink href={`/projects/${project.slug}`} className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-5 py-2.5 text-xs font-bold text-slate-800 transition-colors hover:border-primary-400 hover:text-primary-700">
                  {t("mediaRelatedProject")}: {project.title[language] || project.title.ar}
                  <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                </PageLink>
              )}
            </div>
          </article>
        )}
      </Dialog>
    </SectionShell>
  );
}
