import type { SiteSettings } from "@/types";

/**
 * Default site settings. The admin edits them under site_settings (key = "general");
 * this object is the fallback while the database is empty and fills in any missing field.
 */
export const defaultSiteSettings: SiteSettings = {
  logo: "/images/logo.jpg",
  // Empty: the browser tab shows the emblem files in /public (scripts/build-favicon.mjs).
  favicon: "",
  heroVideo: "/videos/hero-tawasul.mp4",
  heroPoster: "/images/hero-poster.jpg",
  aboutHeroImage: "/images/about-hero.jpg",
  aboutWhoImage: "/images/impact-solar-water.jpg",
  aboutStoryImage: "/images/yemen-historic-sanaa.jpg",
  sectorsHeroImage: "/images/sectors-hero.jpg",
  sectorsIndexImage: "/images/syria-housing-village.jpg",
  whereHeroImage: "/images/where-we-work-hero.jpg",
  projectsHeroImage: "/images/projects-hero.jpg",
  phone: "+90 534 000 0000",
  whatsapp: "+90 534 000 0000",
  email: "info@tawasul-tr.org",
  mapsQuery: "https://maps.app.goo.gl/hw7nk5Yu6JvmxmBz6",
  socials: {
    facebook: "https://www.facebook.com/people/Tavasul-Yard%C4%B1m-ve-Kalk%C4%B1nma/61592097342763/",
    instagram: "https://www.instagram.com/tavasul_ykd/",
    x: "https://x.com/tavasul_ykd",
    threads: "https://www.threads.com/@tavasul.ykd",
    youtube: "",
    linkedin: "",
    telegram: "",
    tiktok: "",
  },
  demoPaymentMode: true,
  // Units per 1 USD; the admin keeps them current under Settings > الدفع والتمويل.
  exchangeRates: { TRY: 34.5, EUR: 0.92, SAR: 3.75 },
  // Hidden until the association holds its fundraising permit; the admin turns it on.
  showFunding: false,
  fundingHiddenProjects: [],
  // What visitors see (admin: إظهار وإخفاء). Every page is shown; donating and the home page's
  // impact story stay off until the association turns them on.
  hiddenPages: [],
  showDonations: false,
  showImpactStory: false,
};
