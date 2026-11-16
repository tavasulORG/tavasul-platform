"use client";

import { motion } from "framer-motion";
import { BookOpen, Download, Eye, FileText } from "lucide-react";
import type { MediaDocument } from "@/types";
import { useLanguage } from "@/context/LanguageContext";
import { assetUrl } from "@/lib/assets";
import { SafeImage } from "@/components/ui/SafeImage";
import { EmptySection, MediaHeading, SectionShell, fadeUp, pick, stagger, useMediaCenter, viewportOnce } from "./shared";

const PILL = "inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-colors";

/** One report: the year on a dark tile, the title and a line about it, then view and download. */
function ReportRow({ doc }: { doc: MediaDocument }) {
  const { language, t } = useLanguage();
  const title = pick(doc.title, language);
  const description = pick(doc.description, language);
  const href = assetUrl(doc.file);

  return (
    <motion.li
      variants={fadeUp}
      className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition-colors hover:border-primary-300 sm:flex-row sm:items-center sm:gap-5 sm:p-5"
    >
      <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-slate-900 font-latin text-lg font-black text-white sm:h-20 sm:w-20 sm:text-xl">
        {doc.year ? <bdi dir="ltr">{doc.year}</bdi> : <FileText className="h-7 w-7 text-primary-300" />}
      </span>

      <div className="min-w-0 flex-1 space-y-1">
        <h3 className="text-sm font-bold leading-snug text-slate-900 sm:text-base">{title}</h3>
        {description && <p className="line-clamp-2 text-xs leading-[1.8] text-slate-500 sm:text-sm">{description}</p>}
        {doc.size && (
          <span className="inline-block text-[11px] font-bold text-slate-500">
            <bdi dir="ltr" className="font-latin">
              PDF · {doc.size}
            </bdi>
          </span>
        )}
      </div>

      {href && (
        <div className="flex shrink-0 items-center gap-2">
          <a href={href} target="_blank" rel="noopener noreferrer" className={`${PILL} border border-slate-300 text-slate-700 hover:border-primary-400 hover:text-primary-700`}>
            <Eye className="h-3.5 w-3.5" />
            {t("mediaView")}
          </a>
          <a href={href} download className={`${PILL} bg-primary-500 text-white hover:bg-primary-600`}>
            <Download className="h-3.5 w-3.5" />
            {t("mediaDownload")}
          </a>
        </div>
      )}
    </motion.li>
  );
}

/** A publication shown as a book cover: the picture (or a branded cover with its title), then title and year. */
function PublicationCard({ doc }: { doc: MediaDocument }) {
  const { language } = useLanguage();
  const title = pick(doc.title, language);
  const href = assetUrl(doc.file);

  const body = (
    <>
      <span className="relative block aspect-[3/4] overflow-hidden rounded-2xl bg-gradient-to-br from-primary-700 to-slate-900 shadow-brand-soft ring-1 ring-slate-200 transition-transform duration-300 group-hover:-translate-y-1">
        {doc.cover ? (
          <SafeImage src={doc.cover} alt="" fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 22vw" className="object-cover" />
        ) : (
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-5 text-center text-white">
            <BookOpen className="h-8 w-8 text-primary-300" />
            <span className="line-clamp-4 font-brand text-sm font-extrabold leading-[1.6]">{title}</span>
          </span>
        )}
        {href && (
          <span className="absolute bottom-3 end-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-900 shadow-lg">
            <Download className="h-4 w-4" />
          </span>
        )}
      </span>
      <span className="block">
        <span className="block text-sm font-bold leading-snug text-slate-900 transition-colors group-hover:text-primary-700">{title}</span>
        {(doc.year || doc.size) && (
          <span className="mt-0.5 block text-[11px] text-slate-500">
            <bdi dir="ltr" className="font-latin">
              {[doc.year, doc.size].filter(Boolean).join(" · ")}
            </bdi>
          </span>
        )}
      </span>
    </>
  );

  return (
    <motion.li variants={fadeUp}>
      {href ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className="group block space-y-3">
          {body}
        </a>
      ) : (
        <div className="group block space-y-3">{body}</div>
      )}
    </motion.li>
  );
}

export function ReportsSection() {
  const { t } = useLanguage();
  const { reports } = useMediaCenter();

  return (
    <SectionShell id="reports">
      <motion.div initial="hidden" whileInView="visible" viewport={viewportOnce} variants={fadeUp}>
        <MediaHeading eyebrow={t("mediaHeroTitle")} title={t("mediaReportsTitle")} description={t("mediaReportsDesc")} />
      </motion.div>
      {reports.length === 0 ? (
        <EmptySection icon={FileText} />
      ) : (
        <motion.ul initial="hidden" whileInView="visible" viewport={viewportOnce} variants={stagger} className="space-y-3">
          {reports.map((doc) => (
            <ReportRow key={doc.id} doc={doc} />
          ))}
        </motion.ul>
      )}
    </SectionShell>
  );
}

export function PublicationsSection() {
  const { t } = useLanguage();
  const { publications } = useMediaCenter();

  return (
    <SectionShell id="publications" tone="mist">
      <motion.div initial="hidden" whileInView="visible" viewport={viewportOnce} variants={fadeUp}>
        <MediaHeading eyebrow={t("mediaHeroTitle")} title={t("mediaPublicationsTitle")} description={t("mediaPublicationsDesc")} />
      </motion.div>
      {publications.length === 0 ? (
        <EmptySection icon={BookOpen} />
      ) : (
        <motion.ul initial="hidden" whileInView="visible" viewport={viewportOnce} variants={stagger} className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
          {publications.map((doc) => (
            <PublicationCard key={doc.id} doc={doc} />
          ))}
        </motion.ul>
      )}
    </SectionShell>
  );
}
