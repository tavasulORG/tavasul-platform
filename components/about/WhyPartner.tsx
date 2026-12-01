"use client";

import { motion } from "framer-motion";
import { FileSearch, Handshake, Languages, Layers, MapPinned, ShieldHalf, type LucideIcon } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useContent } from "@/context/ContentContext";
import { PaleCircle, SectionHeading, fadeUp, stagger, viewportOnce } from "./shared";

/** One icon per reason, in the order of data/about.ts; reasons added later reuse the last one. */
const ICONS: LucideIcon[] = [MapPinned, ShieldHalf, Handshake, FileSearch, Languages, Layers];

export function WhyPartner() {
  const { language, t } = useLanguage();
  const { about: aboutData } = useContent();
  const reasons = aboutData.whyPartner;
  if (reasons.length === 0) return null;

  return (
    <section id="why-partner" className="relative overflow-hidden bg-slate-50 py-16 sm:py-24 scroll-mt-32">
      <PaleCircle size={280} className="-start-36 -top-32" />
      <PaleCircle size={90} className="start-32 top-12 bg-primary-200/50" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <motion.div initial="hidden" whileInView="visible" viewport={viewportOnce} variants={fadeUp}>
          <SectionHeading index="07" title={t("aboutWhyPartnerTitle")} subtitle={t("aboutWhyPartnerSubtitle")} align="center" />
        </motion.div>

        <motion.ul
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          variants={stagger}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6"
        >
          {reasons.map((reason, i) => {
            const Icon = ICONS[Math.min(i, ICONS.length - 1)];
            return (
              <motion.li
                key={reason.id}
                variants={fadeUp}
                className="relative flex gap-4 rounded-[2rem] bg-white border border-slate-200 p-6 hover:border-primary-300 transition-colors"
              >
                <span className="w-12 h-12 shrink-0 rounded-full bg-primary-500 text-white flex items-center justify-center shadow-lg shadow-primary-500/25">
                  <Icon className="w-5 h-5" />
                </span>
                <p className="pt-1 text-sm leading-relaxed text-slate-700 font-medium">{reason[language]}</p>
              </motion.li>
            );
          })}
        </motion.ul>
      </div>
    </section>
  );
}
