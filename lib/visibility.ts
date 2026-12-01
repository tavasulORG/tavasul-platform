import type { HideablePage, SiteSettings } from "@/types";

/**
 * What visitors may see, decided in the admin under "إظهار وإخفاء" and stored in
 * site_settings.general: whole pages (`hiddenPages`), donating (`showDonations`) and the home
 * page's impact story (`showImpactStory`). Pure functions, shared by the site and the admin.
 *
 * A hidden page loses every link that leads to it (menu, footer, buttons, the home-page section
 * that introduces it) and its own address shows a "not available" notice (PageGate).
 */

/** The pages an admin may hide, in menu order. The Arabic labels are for the admin panel. */
export const HIDEABLE_PAGES: { key: HideablePage; path: string; label: string; note: string }[] = [
  { key: "about", path: "/about", label: "عن تواصل", note: "القصة والرؤية والقيم والحوكمة والشركاء" },
  { key: "sectors", path: "/sectors", label: "مجالات العمل", note: "مع قسم المجالات في الصفحة الرئيسية وعمود التذييل" },
  { key: "where-we-work", path: "/where-we-work", label: "أين نعمل", note: "مع قسم المناطق في الصفحة الرئيسية وعمود التذييل" },
  { key: "projects", path: "/projects", label: "المشاريع", note: "القائمة وصفحات المشاريع، مع المشاريع العاجلة في الصفحة الرئيسية" },
  { key: "media", path: "/media", label: "المركز الإعلامي", note: "التقارير والإصدارات والصور والفيديوهات وقصص النجاح" },
  { key: "bank-accounts", path: "/bank-accounts", label: "الحسابات البنكية", note: "مع صندوق الحسابات في الصفحة الرئيسية" },
  { key: "contact", path: "/contact", label: "تواصل معنا", note: "نموذج المراسلة وبيانات المكتب" },
  { key: "volunteer", path: "/volunteer", label: "التطوع", note: "صفحة سفراء الخير والتطوع" },
];

const HIDEABLE_KEYS = new Set<string>(HIDEABLE_PAGES.map((page) => page.key));

export type VisibilitySettings = Pick<SiteSettings, "hiddenPages" | "showDonations" | "showImpactStory">;

/** A saved list cleaned of anything that is not a hideable page (old values, typos, duplicates). */
export function normalizeHiddenPages(value: unknown): HideablePage[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((item): item is HideablePage => typeof item === "string" && HIDEABLE_KEYS.has(item)))];
}

/**
 * The switch an address answers to: a hideable page ("/projects/wells?x=1#top" gives "projects"),
 * "donate" for the donation page, or null for the home page, the admin panel and outside links.
 */
export function pageKeyOf(href: string): HideablePage | "donate" | null {
  if (!href.startsWith("/") || href.startsWith("//")) return null;
  const segment = href.slice(1).split(/[/?#]/, 1)[0];
  if (segment === "donate") return "donate";
  return HIDEABLE_KEYS.has(segment) ? (segment as HideablePage) : null;
}

export function isPageVisible(settings: VisibilitySettings, key: HideablePage | "donate"): boolean {
  if (key === "donate") return settings.showDonations;
  return !settings.hiddenPages.includes(key);
}

/** Whether a link may be shown: false only for an internal address whose page is hidden. */
export function isHrefVisible(settings: VisibilitySettings, href: string): boolean {
  const key = pageKeyOf(href);
  return key === null || isPageVisible(settings, key);
}
