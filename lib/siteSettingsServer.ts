import { cache } from "react";
import type { SiteSettings } from "@/types";
import { defaultSiteSettings } from "@/data/siteSettings";
import { rowsToSettings } from "@/lib/contentMappers";
import { supabaseAnonKey, supabaseUrl } from "@/lib/supabase";

/**
 * The site settings as the server sees them, for app/layout.tsx.
 *
 * The browser also loads them (context/ContentContext.tsx), but only after the page has been
 * drawn. Rendering the first HTML with the saved settings means a page the admin has hidden never
 * flashes its link in the menu, and its address answers with the "not available" notice at once.
 *
 * The answer is cached for a minute, and the admin API drops the cache on every save
 * (SITE_SETTINGS_TAG in app/api/admin/data/route.ts), so a switch shows on the next page load.
 */

export const SITE_SETTINGS_TAG = "site-settings";

const REVALIDATE_SECONDS = 60;
/** A database that does not answer must not hold the page back; the shipped defaults are used. */
const TIMEOUT_MS = 3000;

async function fetchSettings(): Promise<SiteSettings> {
  const response = await fetch(`${supabaseUrl}/rest/v1/site_settings?select=key,data&key=eq.general`, {
    headers: { apikey: supabaseAnonKey, Authorization: `Bearer ${supabaseAnonKey}` },
    next: { revalidate: REVALIDATE_SECONDS, tags: [SITE_SETTINGS_TAG] },
  });
  if (!response.ok) throw new Error(`site_settings answered ${response.status}`);
  return rowsToSettings(await response.json());
}

/** Never throws: any failure (offline, timeout, table missing) gives data/siteSettings.ts. */
export const loadSiteSettings = cache(async (): Promise<SiteSettings> => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const fallback = new Promise<SiteSettings>((resolve) => {
    timer = setTimeout(() => resolve(defaultSiteSettings), TIMEOUT_MS);
  });
  try {
    return await Promise.race([fetchSettings(), fallback]);
  } catch {
    return defaultSiteSettings;
  } finally {
    clearTimeout(timer);
  }
});
