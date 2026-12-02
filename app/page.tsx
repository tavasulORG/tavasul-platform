"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, type Variants } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { useDonation } from "@/context/DonationContext";
import { useContent } from "@/context/ContentContext";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { HeroSlider } from "@/components/home/HeroSlider";
import { TrustJourney } from "@/components/home/TrustJourney";
import { PartnersMarquee } from "@/components/home/PartnersMarquee";
import { SectorIcon } from "@/components/sectors/shared";
import { fieldPhotoAlt, fieldPhotoPosition } from "@/data/fieldPhotos";
import {
  Heart,
  ArrowRight,
  ShieldCheck,
  Users,
  Copy,
  Check,
  Flame,
} from "lucide-react";

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 32 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: EASE_OUT_EXPO,
    },
  },
};

const staggerContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.05,
    },
  },
};

const cardItemVariants: Variants = {
  hidden: { opacity: 0, y: 36, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.65,
      ease: EASE_OUT_EXPO,
    },
  },
};

/** Splits `count` cards into rows of at most `max`, as evenly as possible (7 becomes [4, 3]), so no row is left short. */
function balancedRows(count: number, max: number): number[] {
  if (count <= 0) return [];
  const rows = Math.ceil(count / max);
  const base = Math.floor(count / rows);
  const extra = count % rows;
  return Array.from({ length: rows }, (_, i) => base + (i < extra ? 1 : 0));
}

/** How many cards share the row of the card at `index`. */
function rowSizeAt(rows: number[], index: number): number {
  let first = 0;
  for (const size of rows) {
    if (index < first + size) return size;
    first += size;
  }
  return 1;
}

/** Desktop column span of a card by the size of its row (the grid has 12 columns). */
const LG_SPAN: Record<number, string> = {
  1: "lg:col-span-12",
  2: "lg:col-span-6",
  3: "lg:col-span-4",
  4: "lg:col-span-3",
};

export default function HomePage() {
  const { language, t } = useLanguage();
  const {
    openQuickDonate,
    donationsEnabled,
    projects,
    recentDonations,
    formatAmount,
  } = useDonation();
  const { sectors, regions, bankAccounts } = useContent();

  const [copiedIbanId, setCopiedIbanId] = useState<string | null>(null);

  const urgentProjects = projects.filter((p) => p.status === "urgent" || p.featured).slice(0, 3);
  const donationMinutes: Record<string, number> = { "don-1": 3, "don-2": 11, "don-3": 25, "don-4": 42 };
  const relativeTime = new Intl.RelativeTimeFormat(language === "ar" ? "ar" : language === "tr" ? "tr" : "en", {
    numeric: "auto",
  });

  /** Cards per row for the sectors grid so no row is left with a gap: seven sectors become 4 + 3. */
  const sectorRows = balancedRows(sectors.length, 4);

  const handleCopyIban = (id: string, iban: string) => {
    navigator.clipboard.writeText(iban);
    setCopiedIbanId(id);
    setTimeout(() => setCopiedIbanId(null), 2000);
  };

  return (
    <div className="space-y-16 sm:space-y-24 pb-20">
      {/* 1. Opening slider: photos and videos managed in the admin (components/home/HeroSlider.tsx) */}
      <HeroSlider />

      {/* 2. Why Tavasul? Strategic Trust Journey (Wave Timeline) */}
      <TrustJourney />

      {/* 3. Priority Humanitarian Projects (Top 3 Cards): a call for support, shown only while donations are on */}
      {donationsEnabled && (
        <section className="!mt-10 sm:!mt-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            variants={fadeUpVariants}
            className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
          >
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 bg-red-50 px-3 py-1 rounded-full mb-2">
                <Flame className="w-3.5 h-3.5" />
                <span>{t("urgentFieldResponse")}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-brand">
                {t("urgentProjectsTitle")}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-xl">
                {t("urgentProjectsSubtitle")}
              </p>
            </div>

            <Link
              href="/projects"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#00A3E0] hover:text-[#0284c7] transition"
            >
              <span>{t("viewAllProjects")}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </Link>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={staggerContainerVariants}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
          >
            {urgentProjects.map((project) => (
              <motion.div key={project.id} variants={cardItemVariants} className="h-full flex flex-col">
                <ProjectCard project={project} />
              </motion.div>
            ))}
          </motion.div>
        </section>
      )}

      {/* 4. The impact-story section (components/home/ImpactStorySection.tsx) is hidden at the
          association's request. Its stories stay in the admin and still feed the media centre;
          render <ImpactStorySection /> here to bring it back. */}

      {/* 5. The Core Sectors - Non-traditional Photo Mosaic Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={fadeUpVariants}
          className="text-center space-y-2 max-w-2xl mx-auto"
        >
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-brand">
            {t("homeSectorsTitle")}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
            {t("sectorsSubtitle")}
          </p>
        </motion.div>

        {/* Photo cards: equal cards per row, no empty slot at the end of the grid */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                staggerChildren: 0.09,
                delayChildren: 0.05,
              },
            },
          }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5"
        >
          {sectors.map((sec, idx) => {
            // Every row is filled: the cards of a row share the 12 columns equally (7 sectors = 4 + 3).
            // On two-column tablets an odd last card spans both columns instead of leaving a hole.
            const colSpan = `${LG_SPAN[rowSizeAt(sectorRows, idx)]} ${
              sectors.length % 2 === 1 && idx === sectors.length - 1 ? "md:col-span-2" : ""
            } h-60 sm:h-72`;
            return (
              <motion.div
                key={sec.id}
                variants={cardItemVariants}
                className={colSpan}
              >
                <Link
                  href={`/sectors#${sec.slug}`}
                  className="group relative rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 block w-full h-full"
                >
                  <Image
                    src={sec.coverImage}
                    alt={fieldPhotoAlt(sec.coverImage, language, sec.title[language])}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    style={{ objectPosition: fieldPhotoPosition(sec.coverImage) }}
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/50 to-transparent transition-opacity duration-300 group-hover:from-slate-950" />

                  <div className="absolute inset-0 p-6 sm:p-7 flex flex-col justify-between text-white z-10">
                    <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/20 group-hover:bg-[#00A3E0] group-hover:border-[#00A3E0] transition-colors">
                      <SectorIcon name={sec.iconName} className="w-6 h-6" />
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="font-bold text-lg sm:text-xl text-white group-hover:text-sky-300 transition">
                        {sec.title[language] || sec.title.ar}
                      </h3>
                      <p className="text-xs text-slate-200 line-clamp-2 leading-relaxed opacity-90">
                        {sec.subtitle[language] || sec.subtitle.ar}
                      </p>
                      <div className="pt-2 flex items-center gap-1.5 text-xs font-semibold text-sky-300">
                        <span>{t("exploreProjects")}</span>
                        <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      {/* 6. Where We Work - Geographic Field Presence */}
      <section className="bg-slate-100/70 border-y border-slate-200/60 py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={fadeUpVariants}
            className="text-center space-y-2 max-w-2xl mx-auto"
          >
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-brand">
              {t("regionsTitle")}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              {t("regionsSubtitle")}
            </p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: {
                  staggerChildren: 0.1,
                  delayChildren: 0.05,
                },
              },
            }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5"
          >
            {regions.map((reg) => (
              <motion.div key={reg.id} variants={cardItemVariants}>
                <Link
                  href={`/where-we-work#${reg.slug}`}
                  className="group relative h-72 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 block"
                >
                  <Image
                    src={reg.coverImage}
                    alt={reg.name.ar}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 640px) 100vw, 20vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/40 to-transparent" />

                  <div className="absolute inset-0 p-5 flex flex-col justify-end text-white space-y-1.5 z-10">
                    <span className="text-3xl">{reg.flag}</span>
                    <h3 className="font-bold text-base sm:text-lg group-hover:text-sky-300 transition whitespace-nowrap">
                      {reg.name[language] || reg.name.ar}
                    </h3>
                    <p className="text-[11px] text-slate-300 line-clamp-2 leading-relaxed">
                      {reg.headline[language] || reg.headline.ar}
                    </p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* 7. Official Bank Accounts & Accredited Partnerships */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Bank Accounts IBAN Box: donation accounts, shown only while donations are on */}
        {donationsEnabled && (
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeUpVariants}
            className="bg-gradient-to-br from-brand-sky via-brand-mist to-white text-brand-ink rounded-3xl p-8 sm:p-12 shadow-brand-soft border border-brand-line space-y-8"
          >
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-brand-line pb-6">
              <div>
                <span className="text-primary-700 text-xs font-bold block mb-1">
                  {t("directFinancialDonation")}
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-ink font-brand">
                  {t("officialBankAccounts")}
                </h2>
                <p className="text-xs text-brand-muted mt-1">
                  {t("officialAccountName")}: <strong className="text-brand-ink">{bankAccounts[0]?.accountHolder ?? t("brandSubtitle")}</strong>
                </p>
              </div>

              <Link
                href="/bank-accounts"
                className="py-2.5 px-5 rounded-xl bg-[#00A3E0] hover:bg-[#0284c7] text-white text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-[#00A3E0]/20"
              >
                <span>{t("viewAllInternationalAccounts")}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </Link>
            </div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={staggerContainerVariants}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              {bankAccounts.slice(0, 3).map((acc) => (
                <motion.div
                  key={acc.id}
                  variants={cardItemVariants}
                  className="bg-white rounded-2xl p-4 border border-brand-line shadow-sm space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-brand-ink">{acc.bankName}</span>
                    <span className="text-[10px] bg-sky-100 text-primary-700 px-2 py-0.5 rounded-full font-bold">
                      {acc.currency}
                    </span>
                  </div>
                  <div className="flex items-center justify-between bg-brand-mist p-2.5 rounded-xl border border-brand-line font-mono text-[11px]">
                    <span className="truncate text-brand-muted">{acc.iban}</span>
                    <button
                      type="button"
                      onClick={() => handleCopyIban(acc.id, acc.iban)}
                      className="shrink-0 ms-2 p-1 text-primary-600 hover:text-brand-ink transition"
                      title={t("copyIban")}
                    >
                      {copiedIbanId === acc.id ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        )}

        {/* Governance & Verified Partners Badge */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          variants={fadeUpVariants}
          className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/80 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6"
        >
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#00A3E0] bg-sky-50 px-3 py-1 rounded-full">
              <ShieldCheck className="w-4 h-4 text-[#00A3E0]" />
              <span>{t("officialLicenseBadge")}</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 font-brand">
              {t("transparencyTitle")}
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed max-w-xl">
              {t("transparencySubtitle")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/about#governance"
              className="py-3 px-6 rounded-2xl bg-[#00A3E0] hover:bg-[#0284c7] text-white font-bold text-xs shadow-md transition text-center"
            >
              {t("financialAuditReports")}
            </Link>
            <Link
              href="/about#partners"
              className="py-3 px-6 rounded-2xl bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs border border-slate-200 transition text-center"
            >
              {t("partnersCta")}
            </Link>
          </div>
        </motion.div>
      </section>

      {/* 8. Final Compelling Call to Action (Donate & Volunteer; volunteer only while donations are off) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          variants={{
            hidden: { opacity: 0, y: 36, scale: 0.98 },
            visible: {
              opacity: 1,
              y: 0,
              scale: 1,
              transition: {
                duration: 0.75,
                ease: EASE_OUT_EXPO,
                staggerChildren: 0.14,
                delayChildren: 0.1,
              },
            },
          }}
          className="relative overflow-hidden bg-gradient-to-br from-brand-sky via-brand-mist to-white rounded-3xl p-10 sm:p-16 text-center text-brand-ink space-y-6 shadow-brand-soft border border-brand-line"
        >
          <motion.div
            variants={fadeUpVariants}
            className="max-w-2xl mx-auto space-y-3"
          >
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black font-brand leading-[1.5] lg:leading-[1.4]">
              {t("finalCtaTitle")}
            </h2>
            <p className="text-brand-body text-sm sm:text-base leading-relaxed">
              {t("finalCtaDesc")}
            </p>
          </motion.div>

          <motion.div
            variants={fadeUpVariants}
            className="flex flex-wrap items-center justify-center gap-4 pt-2"
          >
            {donationsEnabled && (
              <button
                type="button"
                onClick={() => openQuickDonate()}
                className="px-8 py-4 rounded-2xl bg-[#00A3E0] hover:bg-[#0284c7] text-white font-black text-sm sm:text-base shadow-xl shadow-[#00A3E0]/30 hover:shadow-[#00A3E0]/40 flex items-center gap-2.5 transition transform hover:-translate-y-0.5"
              >
                <Heart className="w-5 h-5 fill-white" />
                <span>{t("donateNow")}</span>
              </button>
            )}

            <Link
              href="/volunteer"
              className="px-7 py-4 rounded-2xl bg-white hover:bg-brand-sky text-primary-700 font-bold text-sm sm:text-base border border-brand-line shadow-sm transition flex items-center gap-2"
            >
              <Users className="w-4 h-4" />
              <span>{t("joinAsVolunteer")}</span>
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* 9. Our partners: a moving strip of logos (components/home/PartnersMarquee.tsx) */}
      <PartnersMarquee />
    </div>
  );
}

