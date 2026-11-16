"use client";

import { useCallback, useEffect, useState } from "react";
import type { SiteSettings } from "@/types";
import { adminApi } from "@/lib/adminClient";
import { rowsToSettings } from "@/lib/contentMappers";
import { useContent } from "@/context/ContentContext";
import { errorMessage, useToast } from "./ui";

/**
 * Reads and changes who may see the funding figures, which live in site_settings (key "general"):
 * `showFunding` is the master switch for the whole site, `fundingHiddenProjects` lists projects
 * hidden on their own. Each change writes only that row and refreshes the public content, so the
 * site shows it on the next page load without a deployment.
 */
export function useFundingVisibility() {
  const { refresh } = useContent();
  const { toast } = useToast();
  const [general, setGeneral] = useState<Partial<SiteSettings> | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    adminApi
      .list<{ key: string; data: unknown }>("site_settings")
      .then(({ data }) => {
        if (!cancelled) setGeneral((data.find((row) => row.key === "general")?.data as Partial<SiteSettings>) ?? {});
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const settings = general ? rowsToSettings([{ key: "general", data: general }]) : null;

  const save = useCallback(
    async (patch: Partial<SiteSettings>, summary: string): Promise<boolean> => {
      if (!general) return false;
      setSaving(true);
      try {
        const next = { ...general, ...patch };
        await adminApi.upsert("site_settings", { key: "general", data: next }, summary);
        setGeneral(next);
        void refresh();
        return true;
      } catch (err) {
        toast({ tone: "error", title: "تعذر الحفظ", description: errorMessage(err) });
        return false;
      } finally {
        setSaving(false);
      }
    },
    [general, refresh, toast]
  );

  const hiddenProjects = settings?.fundingHiddenProjects ?? [];

  return {
    ready: general !== null,
    error,
    saving,
    /** Master switch: whether visitors may see funding figures at all. */
    visible: settings?.showFunding ?? false,
    hiddenProjects,
    isProjectHidden: (id: string) => hiddenProjects.includes(id),
    setVisible: (visible: boolean) =>
      save({ showFunding: visible }, visible ? "إظهار بيانات التمويل للزوار" : "إخفاء بيانات التمويل عن الزوار"),
    setProjectVisible: (id: string, visible: boolean, title: string) => {
      const hidden = new Set(hiddenProjects);
      if (visible) hidden.delete(id);
      else hidden.add(id);
      return save({ fundingHiddenProjects: [...hidden] }, `${visible ? "إظهار" : "إخفاء"} بيانات التمويل: ${title}`);
    },
  };
}
