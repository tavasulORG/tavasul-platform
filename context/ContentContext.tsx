"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type {
  BankAccount,
  CountryRegion,
  HideablePage,
  HomeContent,
  MediaCenterContent,
  OrganizationInfo,
  Sector,
  SiteSettings,
} from "@/types";
import { supabase } from "@/lib/supabase";
import { sectorsData } from "@/data/sectors";
import { regionsData } from "@/data/regions";
import { bankAccountsData } from "@/data/bankAccounts";
import { aboutData } from "@/data/about";
import { defaultSiteSettings } from "@/data/siteSettings";
import { defaultHomeContent } from "@/data/homeContent";
import { defaultMediaCenter } from "@/data/mediaCenter";
import {
  rowToBankAccount,
  rowToRegion,
  rowToSector,
  rowsToAbout,
  rowsToHome,
  rowsToMedia,
  rowsToSettings,
} from "@/lib/contentMappers";
import { startPreviewListener, usePreview } from "@/lib/previewBridge";
import { isHrefVisible, isPageVisible } from "@/lib/visibility";

/**
 * Site content that the admin edits: sectors, regions, bank accounts, the About page,
 * site settings and the home-page stories. Loaded from Supabase with the data/*.ts files
 * as the fallback, and overridden by the admin's unsaved draft inside the preview iframe.
 */

interface ContentValue {
  sectors: Sector[];
  regions: CountryRegion[];
  bankAccounts: BankAccount[];
  about: OrganizationInfo;
  settings: SiteSettings;
  home: HomeContent;
  /** The media center (reports, publications, photos, videos, stories); call ensureMedia() before reading it. */
  media: MediaCenterContent;
  /** Loads the media center from the database once. The home page never needs it, so it is not part of the first load. */
  ensureMedia: () => void;
  /** True once at least one table answered from the database. */
  isDbLoaded: boolean;
  refresh: () => Promise<void>;
}

const ContentContext = createContext<ContentValue | undefined>(undefined);

interface Loaded {
  sectors: Sector[];
  regions: CountryRegion[];
  bankAccounts: BankAccount[];
  about: OrganizationInfo;
  settings: SiteSettings;
  home: HomeContent;
  media: MediaCenterContent;
}

const DEFAULTS: Loaded = {
  sectors: sectorsData,
  regions: regionsData,
  bankAccounts: bankAccountsData,
  about: aboutData,
  settings: defaultSiteSettings,
  home: defaultHomeContent,
  media: defaultMediaCenter,
};

async function loadFromDatabase(): Promise<{ data: Partial<Loaded>; touched: boolean }> {
  const [sectors, regions, banks, org, settings] = await Promise.all([
    supabase.from("sectors").select("*").order("sort_order", { ascending: true }),
    supabase.from("regions").select("*").order("sort_order", { ascending: true }),
    supabase.from("bank_accounts").select("*").eq("is_active", true).order("sort_order", { ascending: true }),
    supabase.from("organization_info").select("key,data"),
    // The media center row can be large and only /media needs it; it loads through ensureMedia().
    supabase.from("site_settings").select("key,data").neq("key", "media"),
  ]);

  const data: Partial<Loaded> = {};
  let touched = false;

  if (!sectors.error && sectors.data && sectors.data.length > 0) {
    data.sectors = sectors.data.map(rowToSector);
    touched = true;
  }
  if (!regions.error && regions.data && regions.data.length > 0) {
    data.regions = regions.data.map(rowToRegion);
    touched = true;
  }
  if (!banks.error && banks.data && banks.data.length > 0) {
    data.bankAccounts = banks.data.map(rowToBankAccount);
    touched = true;
  }
  if (!org.error && org.data && org.data.length > 0) {
    data.about = rowsToAbout(org.data);
    touched = true;
  }
  if (!settings.error && settings.data && settings.data.length > 0) {
    data.settings = rowsToSettings(settings.data);
    data.home = rowsToHome(settings.data);
    touched = true;
  }
  return { data, touched };
}

interface ContentProviderProps {
  children: React.ReactNode;
  /**
   * The saved settings as the server read them (app/layout.tsx). The first HTML is drawn with
   * them, so hidden pages and switched-off sections never flash before the browser's own load.
   */
  initialSettings?: SiteSettings;
}

export function ContentProvider({ children, initialSettings }: ContentProviderProps) {
  const [loaded, setLoaded] = useState<Loaded>(() => (initialSettings ? { ...DEFAULTS, settings: initialSettings } : DEFAULTS));
  const [isDbLoaded, setIsDbLoaded] = useState(false);
  const mediaRequested = useRef(false);
  const preview = usePreview();

  const loadMedia = useCallback(async () => {
    try {
      const { data, error } = await supabase.from("site_settings").select("key,data").eq("key", "media");
      if (!error && data && data.length > 0) {
        setLoaded((current) => ({ ...current, media: rowsToMedia(data) }));
      }
    } catch (err) {
      console.warn("Using local media center fallback:", err);
    }
  }, []);

  const ensureMedia = useCallback(() => {
    if (mediaRequested.current) return;
    mediaRequested.current = true;
    void loadMedia();
  }, [loadMedia]);

  const refresh = useCallback(async () => {
    try {
      const { data, touched } = await loadFromDatabase();
      if (touched) {
        setLoaded((current) => ({ ...current, ...data }));
        setIsDbLoaded(true);
      }
    } catch (err) {
      console.warn("Using local content fallback:", err);
    }
    if (mediaRequested.current) await loadMedia();
  }, [loadMedia]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  // Inside the admin's preview iframe: accept the draft and scroll to the edited section.
  useEffect(() => startPreviewListener(), []);
  useEffect(() => {
    if (!preview.scrollTo) return;
    const id = preview.scrollTo;
    const timer = setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
    return () => clearTimeout(timer);
  }, [preview.scrollTo]);

  const value = useMemo<ContentValue>(() => {
    const o = preview.overrides;
    return {
      sectors: o.sectors ?? loaded.sectors,
      regions: o.regions ?? loaded.regions,
      bankAccounts: o.bankAccounts ?? loaded.bankAccounts,
      about: o.about ?? loaded.about,
      settings: o.settings ?? loaded.settings,
      home: o.home ?? loaded.home,
      media: o.media ?? loaded.media,
      ensureMedia,
      isDbLoaded,
      refresh,
    };
  }, [loaded, preview.overrides, isDbLoaded, refresh, ensureMedia]);

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent(): ContentValue {
  const context = useContext(ContentContext);
  if (!context) throw new Error("useContent must be used within a ContentProvider");
  return context;
}

/**
 * What visitors may see, from the switches in the admin's "إظهار وإخفاء" (lib/visibility.ts).
 * `page` answers for a whole page, `link` for any address a button points to, `donations` for
 * every "donate" button and the donation drawer, `impactStory` for the home page's story slider.
 */
export function useVisibility() {
  const { settings } = useContent();
  return useMemo(
    () => ({
      donations: settings.showDonations,
      impactStory: settings.showImpactStory,
      page: (key: HideablePage) => isPageVisible(settings, key),
      link: (href: string) => isHrefVisible(settings, href),
    }),
    [settings]
  );
}

/* Derived figures used by several pages. */

export function sectorTotalsOf(sectors: Sector[]) {
  const totals = sectors.reduce(
    (acc, sector) => ({
      projects: acc.projects + sector.stats.projectsCount,
      beneficiaries: acc.beneficiaries + sector.stats.beneficiariesCount,
      completed: acc.completed + sector.stats.completedProjects,
    }),
    { projects: 0, beneficiaries: 0, completed: 0 }
  );
  const completionRate = totals.projects > 0 ? Math.round((totals.completed / totals.projects) * 100) : 0;
  return { ...totals, completionRate };
}

export function regionTotalsOf(regions: CountryRegion[]) {
  return regions.reduce(
    (acc, region) => ({
      regions: acc.regions + 1,
      projects: acc.projects + region.activeProjectsCount,
      beneficiaries: acc.beneficiaries + region.beneficiariesCount,
    }),
    { regions: 0, projects: 0, beneficiaries: 0 }
  );
}
