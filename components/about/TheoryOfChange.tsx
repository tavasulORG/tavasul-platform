"use client";

import { Fragment } from "react";
import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useContent } from "@/context/ContentContext";
import { PaleCircle, SectionHeading, fadeUp, stagger, viewportOnce } from "./shared";

/**
 * The profile's "theory of change" graphic: numbered circles, each reading "from X" over "to Y",
 * linked by arrows in reading order (they flip in Arabic).
 */
export function TheoryOfChange() {
  const { language, t } = useLanguage();
  const { about: aboutData } = useContent();
  const steps = aboutData.theoryOfChange;
  if (steps.length === 0) return null;

  return (
    <section id="theory-of-change" className="relative overflow-hidden bg-white py-16 sm:py-24 scroll-mt-32">
      <PaleCircle size={260} className="-end-32 -bottom-32" />
      <PaleCircle size={80} className="end-32 bottom-10 bg-primary-50" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <motion.div initial="hidden" whileInView="visible" viewport={viewportOnce} variants={fadeUp}>
          <SectionHeading index="08" title={t("aboutChangeTitle")} subtitle={t("aboutChangeSubtitle")} align="center" />
        </motion.div>

        <motion.ol
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          variants={stagger}
          className="flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-4"
        >
          {steps.map((step, i) => (
            <Fragment key={step.id}>
              {i > 0 && (
                <li aria-hidden className="text-primary-400">
                  <ChevronRight className="w-7 h-7 rotate-90 lg:rotate-0 rtl:lg:-scale-x-100" />
                </li>
              )}
              <motion.li variants={fadeUp} className="relative shrink-0">
                <span aria-hidden className="absolute -inset-3 rounded-full border-2 border-dashed border-primary-300" />
                <div className="relative w-60 h-60 sm:w-64 sm:h-64 rounded-full bg-primary-50 flex flex-col items-center justify-center text-center px-8">
                  <span className="font-latin font-black text-5xl text-primary-200 leading-none mb-3">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="font-bold text-slate-900 text-base sm:text-lg leading-snug">{step.from[language]}</span>
                  <span className="font-brand font-extrabold text-primary-600 text-lg sm:text-xl leading-snug">
                    {step.to[language]}
                  </span>
                </div>
              </motion.li>
            </Fragment>
          ))}
        </motion.ol>
      </div>
    </section>
  );
}
