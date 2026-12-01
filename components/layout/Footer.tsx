"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import { useContent, useVisibility } from "@/context/ContentContext";
import { PageLink } from "@/components/ui/PageLink";
import { assetUrl } from "@/lib/assets";
import { SocialLinks, useHasSocials } from "./SocialLinks";
import {
  ShieldCheck,
  MapPin,
  Phone,
  Mail,
  Heart,
  ExternalLink,
} from "lucide-react";

export function Footer() {
  const { language, t } = useLanguage();
  const { sectors, regions, settings } = useContent();
  const visibility = useVisibility();
  const hasSocials = useHasSocials();
  const pathname = usePathname();

  // The admin panel has its own shell.
  if (pathname?.startsWith("/admin")) return null;

  // Pages hidden in the admin (إظهار وإخفاء) lose their links and their column.
  const showSectors = visibility.page("sectors");
  const showRegions = visibility.page("where-we-work");
  const showProjects = visibility.page("projects");
  const importantLinks = [
    { href: "/about#story", label: t("navStory") },
    { href: "/about", label: t("navWhoWeAre") },
    { href: "/about#governance", label: t("navGovernance") },
    { href: "/about#partners", label: t("navPartners") },
    { href: "/media", label: t("navMedia") },
    { href: "/bank-accounts", label: t("navBanks") },
    { href: "/volunteer", label: t("navVolunteer") },
    { href: "/contact", label: t("navContact") },
  ].filter((item) => visibility.link(item.href));
  const legalLinks = [
    { href: "/about#governance", label: t("privacyPolicy") },
    { href: "/about#governance", label: t("termsConditions") },
    { href: "/bank-accounts", label: t("approvedDonationAccounts") },
  ].filter((item) => visibility.link(item.href));

  return (
    <footer className="bg-gradient-to-b from-brand-ink to-brand-dark text-slate-300 text-xs">
      {/* Top Banner / Registration Badge */}
      <div className="bg-white border-b border-brand-line py-6 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-brand-sky border border-brand-line flex items-center justify-center text-primary-600 shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="text-brand-ink font-bold text-sm">
                {t("footerLegalTitle")}
              </div>
              <div className="text-[11px] text-brand-muted">
                {t("footerLegalDescription")}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <PageLink
              href="/about#governance"
              className="py-2 px-4 rounded-xl bg-white hover:bg-brand-sky text-primary-700 font-semibold text-xs transition border border-brand-line shadow-sm flex items-center gap-1.5"
            >
              <span>{t("governanceReports")}</span>
              <ExternalLink className="w-3 h-3 text-primary-600" />
            </PageLink>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
        {/* Column 1: Brand Info */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center gap-3">
            <img
              src={assetUrl(settings.logo)}
              alt="Tawasul"
              className="h-10 w-auto object-contain rounded-lg bg-white p-1"
            />
            <div>
              <div className="text-white font-bold text-base">{t("brandName")}</div>
              <div className="text-[10px] text-primary-400 font-semibold tracking-wider">
                {t("brandSubtitle")}
              </div>
            </div>
          </div>

          <p className="text-slate-300 text-xs leading-relaxed max-w-md">
            {t("footerAbout")}
          </p>

          <div className="space-y-2 pt-2 text-[11px]">
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-primary-400 shrink-0" />
              <span>{t("address")}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-primary-400 shrink-0" />
              <span dir="ltr">{settings.phone}</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-primary-400 shrink-0" />
              <span>{settings.email}</span>
            </div>
          </div>

          {hasSocials && (
            <div className="space-y-2.5 pt-2">
              <div className="text-[11px] font-bold text-white">{t("socialFollowUs")}</div>
              <SocialLinks variant="footer" />
            </div>
          )}
        </div>

        {/* Column 2: Sectors */}
        {showSectors && (
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm tracking-wide">
              {t("navSectors")}
            </h4>
            <ul className="space-y-2">
              {sectors.map((sec) => (
                <li key={sec.id}>
                  <Link
                    href={`/sectors#${sec.slug}`}
                    className="hover:text-primary-400 transition block truncate"
                  >
                    {sec.title[language] || sec.title.ar}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Column 3: Where We Work (the projects link stays on its own when only the regions are hidden) */}
        {(showRegions || showProjects) && (
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm tracking-wide">
              {showRegions ? t("navWhereWeWork") : t("navProjects")}
            </h4>
            <ul className="space-y-2">
              {showRegions &&
                regions.map((reg) => (
                  <li key={reg.id}>
                    <Link
                      href={`/where-we-work#${reg.slug}`}
                      className="hover:text-primary-400 transition flex items-center gap-1.5"
                    >
                      <span>{reg.flag}</span>
                      <span>{reg.name[language] || reg.name.ar}</span>
                    </Link>
                  </li>
                ))}
              {showProjects && (
                <li className={showRegions ? "pt-2" : undefined}>
                  <Link
                    href="/projects"
                    className="text-primary-400 hover:text-white font-bold block"
                  >
                    {t("allHumanitarianProjects")} →
                  </Link>
                </li>
              )}
            </ul>
          </div>
        )}

        {/* Column 4: Quick Navigation & Transparency */}
        {importantLinks.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm tracking-wide">
              {t("importantLinks")}
            </h4>
            <ul className="space-y-2">
              {importantLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-primary-400 transition">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10 bg-slate-950 py-6 px-4 sm:px-8 text-center text-[11px] text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>{t("allRightsReserved")}</p>
          <div className="flex items-center gap-4">
            {legalLinks.map((item, index) => (
              <React.Fragment key={item.label}>
                {index > 0 && <span>•</span>}
                <Link href={item.href} className="hover:text-primary-400 transition">
                  {item.label}
                </Link>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

