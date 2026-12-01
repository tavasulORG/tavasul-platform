"use client";

import { PageLink } from "@/components/ui/PageLink";
import { motion } from "framer-motion";
import { Mail } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { MediaHero } from "./MediaHero";
import { PublicationsSection, ReportsSection } from "./DocumentSections";
import { PhotosSection } from "./PhotosSection";
import { VideosSection } from "./VideosSection";
import { StoriesSection } from "./StoriesSection";
import { fadeUp, viewportOnce } from "./shared";

/** /media: reports, publications, photos, videos and success stories on one page. */
export function MediaCenter() {
  const { t } = useLanguage();

  return (
    <div>
      <MediaHero />
      <ReportsSection />
      <PublicationsSection />
      <PhotosSection />
      <VideosSection />
      <StoriesSection />

      <section className="bg-slate-900 py-14 text-white sm:py-20">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          variants={fadeUp}
          className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-4 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8"
        >
          <div className="max-w-2xl space-y-2">
            <h2 className="font-brand text-2xl font-extrabold sm:text-3xl">{t("mediaPressTitle")}</h2>
            <p className="text-sm leading-[1.9] text-slate-300">{t("mediaPressDesc")}</p>
          </div>
          <PageLink
            href="/contact"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-primary-500 px-7 py-3.5 text-sm font-black text-white transition-colors hover:bg-primary-600"
          >
            <Mail className="h-4 w-4" />
            {t("navContact")}
          </PageLink>
        </motion.div>
      </section>
    </div>
  );
}
