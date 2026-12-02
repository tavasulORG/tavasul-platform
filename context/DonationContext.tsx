"use client";

import React, { createContext, useContext, useState, useEffect, useMemo } from "react";
import { Currency, DonationRecord, Project } from "@/types";
import { supabase } from "@/lib/supabase";
import { rowToProject } from "@/lib/contentMappers";
import { isPreviewWindow, usePreview } from "@/lib/previewBridge";
import { useContent } from "@/context/ContentContext";
import { isDonationsEnabled } from "@/lib/funding";
import confetti from "canvas-confetti";

interface DonationContextType {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  currencySymbol: string;
  exchangeRate: number; // to 1 USD
  formatAmount: (amountUSD: number) => string;
  convertUSDToCurrency: (amountUSD: number) => number;
  convertCurrencyToUSD: (amount: number) => number;

  /**
   * False while the association may not collect donations (site settings). Every donate button,
   * bank-account link and the currency picker render only when this is true.
   */
  donationsEnabled: boolean;

  // Quick Donate Drawer
  isQuickDonateOpen: boolean;
  openQuickDonate: (projectId?: string, defaultAmountUSD?: number) => void;
  closeQuickDonate: () => void;
  selectedProjectId: string | null;
  defaultAmountUSD: number;

  // Projects dynamic state
  projects: Project[];
  getProjectById: (id: string) => Project | undefined;
  getProjectBySlug: (slug: string) => Project | undefined;

  // Submit donation simulation
  submitDonation: (data: {
    donorName: string;
    donorEmail: string;
    donorPhone?: string;
    isAnonymous: boolean;
    amount: number;
    currency: Currency;
    projectId?: string;
    sectorSlug?: any;
    paymentMethod: "card" | "bank_transfer";
  }) => Promise<DonationRecord>;

  recentDonations: DonationRecord[];
  activeReceipt: DonationRecord | null;
  setActiveReceipt: (rec: DonationRecord | null) => void;
}

const SYMBOLS: Record<Currency, string> = { USD: "$", TRY: "₺", EUR: "€", SAR: "ر.س" };

const INITIAL_DONATIONS: DonationRecord[] = [
  {
    id: "don-1",
    receiptNumber: "TAW-2026-9041",
    donorName: "فاعل خير",
    donorEmail: "donor1@example.com",
    isAnonymous: true,
    amount: 150,
    currency: "USD",
    amountUSD: 150,
    projectId: "proj-1",
    projectTitle: "إطعام وتدفئة العائلات في قطاع غزة",
    paymentMethod: "card",
    status: "success",
    timestamp: "منذ 3 دقائق",
  },
  {
    id: "don-2",
    receiptNumber: "TAW-2026-9040",
    donorName: "أحمد سليم - إسطنبول",
    donorEmail: "ahmed@example.com",
    isAnonymous: false,
    amount: 2500,
    currency: "TRY",
    amountUSD: 72.4,
    projectId: "proj-2",
    projectTitle: "سقيا الأمل: حفر الآبار في اليمن",
    paymentMethod: "card",
    status: "success",
    timestamp: "منذ 11 دقيقة",
  },
  {
    id: "don-3",
    receiptNumber: "TAW-2026-9039",
    donorName: "أم عبد الله",
    donorEmail: "donor3@example.com",
    isAnonymous: false,
    amount: 1000,
    currency: "SAR",
    amountUSD: 266.6,
    projectId: "proj-3",
    projectTitle: "قرية تواصل السكنية للنازحين",
    paymentMethod: "card",
    status: "success",
    timestamp: "منذ 25 دقيقة",
  },
  {
    id: "don-4",
    receiptNumber: "TAW-2026-9038",
    donorName: "فاعل خير",
    donorEmail: "donor4@example.com",
    isAnonymous: true,
    amount: 50,
    currency: "EUR",
    amountUSD: 54.3,
    projectId: "proj-4",
    projectTitle: "كفالة أيتام الزلزال",
    paymentMethod: "card",
    status: "success",
    timestamp: "منذ 42 دقيقة",
  },
];

/** Admin sort order first (0 = unsorted, last), then the largest goal, as the site always listed them. */
function sortProjects(list: Project[]): Project[] {
  return [...list].sort((a, b) => {
    const sa = a.sortOrder ?? 0;
    const sb = b.sortOrder ?? 0;
    if (sa !== sb) return sa === 0 ? 1 : sb === 0 ? -1 : sa - sb;
    return b.goalAmount - a.goalAmount;
  });
}

const DonationContext = createContext<DonationContextType | undefined>(undefined);

export function DonationProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<Currency>("USD");
  const [isQuickDonateOpen, setIsQuickDonateOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [defaultAmountUSD, setDefaultAmountUSD] = useState(50);
  // Starts empty: the projects are whatever the database holds. The examples in data/projects.ts
  // only seed a new database; showing them here would bring deleted projects back on the site.
  const [storedProjects, setProjects] = useState<Project[]>([]);
  const [recentDonations, setRecentDonations] = useState<DonationRecord[]>(INITIAL_DONATIONS);
  const [activeReceipt, setActiveReceipt] = useState<DonationRecord | null>(null);
  const preview = usePreview();
  // Exchange rates are kept in the admin (Settings > الدفع والتمويل); every amount is stored in USD.
  const { settings } = useContent();
  const rates = useMemo<Record<Currency, number>>(() => ({ USD: 1, ...settings.exchangeRates }), [settings.exchangeRates]);
  const donationsEnabled = isDonationsEnabled(settings);

  // 1. Fetch Projects from Supabase
  useEffect(() => {
    async function loadProjects() {
      try {
        const { data, error } = await supabase.from("projects").select("*");
        if (data && !error) {
          setProjects(sortProjects(data.map(rowToProject)));
        }
      } catch (err) {
        console.warn("Could not load the projects:", err);
      }
    }

    loadProjects();
  }, []);

  // 2. Recent donations from Supabase, only while the site may show donations at all.
  useEffect(() => {
    if (!donationsEnabled) return;
    async function loadDonations() {
      try {
        const { data, error } = await supabase
          .from("donations")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(10);

        if (data && data.length > 0 && !error) {
          const mapped: DonationRecord[] = data.map((d: any) => ({
            id: d.id,
            receiptNumber: d.receipt_number,
            donorName: d.donor_name,
            donorEmail: d.donor_email,
            isAnonymous: d.is_anonymous,
            amount: Number(d.amount),
            currency: d.currency,
            amountUSD: Number(d.amount_usd),
            projectId: d.project_id,
            projectTitle: d.project_title,
            sectorSlug: d.sector_slug,
            paymentMethod: d.payment_method,
            status: d.status,
            timestamp: "حديثاً",
          }));
          setRecentDonations(mapped);
        }
      } catch (err) {
        console.warn("Using local initial donations fallback:", err);
      }
    }

    void loadDonations();
  }, [donationsEnabled]);

  useEffect(() => {
    const saved = localStorage.getItem("tawasul_currency") as Currency;
    if (saved && SYMBOLS[saved]) {
      setCurrencyState(saved);
    }
  }, []);

  // The admin's preview iframe injects the project being edited (unsaved draft).
  const projects = useMemo(() => {
    const drafts = preview.overrides.projects;
    if (!drafts || drafts.length === 0) return storedProjects;
    const byId = new Map(drafts.map((p) => [p.id, p]));
    const merged = storedProjects.map((p) => byId.get(p.id) ?? p);
    const existing = new Set(storedProjects.map((p) => p.id));
    drafts.forEach((p) => {
      if (!existing.has(p.id)) merged.push(p);
    });
    return sortProjects(merged);
  }, [storedProjects, preview.overrides.projects]);

  const setCurrency = (c: Currency) => {
    setCurrencyState(c);
    localStorage.setItem("tawasul_currency", c);
  };

  const currencySymbol = SYMBOLS[currency];
  const exchangeRate = rates[currency];

  const convertUSDToCurrency = (amountUSD: number): number => {
    return Math.round(amountUSD * exchangeRate);
  };

  const convertCurrencyToUSD = (amount: number): number => {
    return amount / exchangeRate;
  };

  const formatAmount = (amountUSD: number): string => {
    const converted = convertUSDToCurrency(amountUSD);
    // Fixed locale: the browser's own would print Arabic-Indic digits for Arabic visitors,
    // which differ from the server's HTML (hydration error) and from the site's Latin figures.
    return `${converted.toLocaleString("en-US")} ${currencySymbol}`;
  };

  const openQuickDonate = (projectId?: string, amountUSD?: number) => {
    // A button that was missed must still do nothing while donations are off.
    if (!donationsEnabled) return;
    if (projectId) setSelectedProjectId(projectId);
    else setSelectedProjectId(null);

    if (amountUSD) setDefaultAmountUSD(amountUSD);
    setIsQuickDonateOpen(true);
  };

  const closeQuickDonate = () => {
    setIsQuickDonateOpen(false);
  };

  const getProjectById = (id: string) => projects.find((p) => p.id === id);
  const getProjectBySlug = (slug: string) => projects.find((p) => p.slug === slug);

  const submitDonation = async (data: {
    donorName: string;
    donorEmail: string;
    donorPhone?: string;
    isAnonymous: boolean;
    amount: number;
    currency: Currency;
    projectId?: string;
    sectorSlug?: any;
    paymentMethod: "card" | "bank_transfer";
  }): Promise<DonationRecord> => {
    if (!donationsEnabled) throw new Error("Donations are turned off in the site settings");
    const amountInUSD = data.amount / rates[data.currency];
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const receiptNum = `TAW-${new Date().getFullYear()}-${randomSuffix}`;

    const matchedProject = projects.find((p) => p.id === data.projectId);

    const newRecord: DonationRecord = {
      id: `don-${Date.now()}`,
      receiptNumber: receiptNum,
      donorName: data.isAnonymous ? "فاعل خير" : data.donorName,
      donorEmail: data.donorEmail,
      donorPhone: data.donorPhone,
      isAnonymous: data.isAnonymous,
      amount: data.amount,
      currency: data.currency,
      amountUSD: amountInUSD,
      projectId: data.projectId,
      projectTitle: matchedProject ? matchedProject.title.ar : "صندوق التبرع العام",
      sectorSlug: data.sectorSlug,
      paymentMethod: data.paymentMethod,
      status: "success",
      timestamp: "الآن",
    };

    // Update Project metrics live
    if (data.projectId) {
      setProjects((prev) =>
        prev.map((proj) => {
          if (proj.id === data.projectId) {
            return {
              ...proj,
              raisedAmount: Math.min(proj.goalAmount, proj.raisedAmount + Math.round(amountInUSD)),
              donorsCount: proj.donorsCount + 1,
            };
          }
          return proj;
        })
      );
    }

    setRecentDonations((prev) => [newRecord, ...prev.slice(0, 9)]);
    setActiveReceipt(newRecord);

    // Save donation to Supabase (never from the admin's preview iframe).
    if (!isPreviewWindow()) {
      try {
        await supabase.from("donations").insert({
          id: newRecord.id,
          receipt_number: newRecord.receiptNumber,
          donor_name: newRecord.donorName,
          donor_email: newRecord.donorEmail,
          donor_phone: data.donorPhone,
          is_anonymous: newRecord.isAnonymous,
          amount: newRecord.amount,
          currency: newRecord.currency,
          amount_usd: newRecord.amountUSD,
          project_id: newRecord.projectId,
          project_title: newRecord.projectTitle,
          sector_slug: newRecord.sectorSlug,
          payment_method: newRecord.paymentMethod,
          status: newRecord.status,
          created_at: new Date().toISOString(),
        });

        // Bump the project's totals through the security-definer function (supabase/schema.sql).
        if (data.projectId && matchedProject) {
          await supabase.rpc("apply_donation", {
            p_project_id: data.projectId,
            p_amount_usd: Math.round(amountInUSD),
          });
        }
      } catch (dbErr) {
        console.warn("Could not sync donation to Supabase:", dbErr);
      }
    }

    // Fire festive celebratory confetti
    try {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#00A3E0", "#10b981", "#f59e0b", "#38bdf8"],
      });
    } catch {
      // Ignore if unavailable
    }

    return newRecord;
  };

  return (
    <DonationContext.Provider
      value={{
        currency,
        setCurrency,
        currencySymbol,
        exchangeRate,
        formatAmount,
        convertUSDToCurrency,
        convertCurrencyToUSD,
        donationsEnabled,
        isQuickDonateOpen: donationsEnabled && isQuickDonateOpen,
        openQuickDonate,
        closeQuickDonate,
        selectedProjectId,
        defaultAmountUSD,
        projects,
        getProjectById,
        getProjectBySlug,
        submitDonation,
        recentDonations,
        activeReceipt: donationsEnabled ? activeReceipt : null,
        setActiveReceipt,
      }}
    >
      {children}
    </DonationContext.Provider>
  );
}

export function useDonation() {
  const context = useContext(DonationContext);
  if (!context) {
    throw new Error("useDonation must be used within a DonationProvider");
  }
  return context;
}
