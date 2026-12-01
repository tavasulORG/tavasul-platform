export type Language = 'ar' | 'tr' | 'en';
export type Currency = 'USD' | 'TRY' | 'EUR' | 'SAR';

/** The sectors shipped with the site. New sectors added in the admin get their own slug. */
export type KnownSectorSlug =
  | 'education'
  | 'health'
  | 'emergency-relief'
  | 'economic-empowerment'
  | 'child-women'
  | 'wash'
  | 'shelter';
export type SectorSlug = KnownSectorSlug | (string & {});

/** The regions shipped with the site (and drawn on the map). New regions get their own slug. */
export type KnownCountrySlug = 'turkey' | 'yemen' | 'syria' | 'palestine' | 'africa';
export type CountrySlug = KnownCountrySlug | (string & {});

export interface LocalizedString {
  ar: string;
  tr: string;
  en: string;
}

export interface ProjectUpdate {
  date: string;
  title: LocalizedString;
  text: LocalizedString;
  image?: string;
}

export interface Project {
  id: string;
  slug: string;
  title: LocalizedString;
  summary: LocalizedString;
  description: LocalizedString;
  sectorSlug: SectorSlug;
  countrySlug: CountrySlug;
  countryName: LocalizedString;
  targetGroups: LocalizedString[];
  beneficiariesCount: number;
  goalAmount: number; // in USD
  raisedAmount: number; // in USD
  donorsCount: number;
  status: 'urgent' | 'active' | 'completed';
  featured: boolean;
  coverImage: string;
  gallery: string[];
  updates: ProjectUpdate[];
  createdAt: string;
  sortOrder?: number;
}

export interface Sector {
  id: string;
  slug: SectorSlug;
  title: LocalizedString;
  subtitle: LocalizedString;
  description: LocalizedString;
  iconName: string;
  coverImage: string;
  /**
   * Optional second photo for the sector's section on /sectors (the layouts with two photos);
   * without it a related project's photo is used. Stored inside the `stats` JSON of the sectors
   * table, which has no column of its own for it.
   */
  secondImage?: string;
  objectives: LocalizedString[];
  stats: {
    projectsCount: number;
    beneficiariesCount: number;
    completedProjects: number;
  };
}

export interface CountryRegion {
  id: string;
  slug: CountrySlug;
  name: LocalizedString;
  headline: LocalizedString;
  overview: LocalizedString;
  flag: string;
  coverImage: string;
  beneficiariesCount: number;
  activeProjectsCount: number;
  keyInterventions: LocalizedString[];
}

export interface BankAccount {
  id: string;
  bankName: string;
  accountHolder: string;
  currency: 'TRY' | 'USD' | 'EUR';
  iban: string;
  swiftCode: string;
  branchName: string;
  iconColor: string;
  isActive?: boolean;
}

export interface DonationRecord {
  id: string;
  receiptNumber: string;
  donorName: string;
  donorEmail: string;
  donorPhone?: string;
  isAnonymous: boolean;
  amount: number;
  currency: Currency;
  amountUSD: number;
  projectId?: string;
  projectTitle?: string;
  sectorSlug?: SectorSlug;
  paymentMethod: 'card' | 'bank_transfer';
  status: 'success' | 'pending';
  timestamp: string;
}

/* ----------------------------------------------------------------------------
 * Organization information (the About page), stored in organization_info.
 * ------------------------------------------------------------------------- */

export interface StorySection {
  title: string;
  lead: string;
  body: string;
}

export interface WhoSection {
  title: string;
  content: string;
}

export interface AboutGoal {
  id: string;
  ar: string;
  tr: string;
  en: string;
}

export interface AboutValue {
  id: string;
  number: string;
  ar: string;
  tr: string;
  en: string;
  desc: LocalizedString;
}

export interface TargetGroup {
  number: number;
  ar: string;
  tr: string;
  en: string;
}

export interface BoardMember {
  name: string;
  roleAr: string;
  roleTr: string;
  roleEn: string;
  /** Optional portrait uploaded in the admin; the initials icon shows otherwise. */
  photo?: string;
}

export interface GovernanceReport {
  year: string;
  titleAr: string;
  titleTr: string;
  titleEn: string;
  size: string;
  /** Uploaded PDF; the card becomes a download link when set. */
  url?: string;
}

export interface Partner {
  /** Stored as "Arabic name (Latin name)". */
  name: string;
  /** Optional caption under the name (one of the types of the admin's list); empty shows none. */
  type: string;
  /** With a logo the partner also appears in the logo strip at the foot of the home page. */
  logo?: string;
  website?: string;
}

export interface OrganizationInfo {
  licenseNumber: string;
  foundedYear: number;
  foundationCity: string;
  originHeritage: string;
  ourStory: Record<Language, StorySection>;
  whoWeAre: Record<Language, WhoSection>;
  vision: LocalizedString;
  mission: LocalizedString;
  goals: AboutGoal[];
  values: AboutValue[];
  targetGroups: TargetGroup[];
  governance: {
    boardOfDirectors: BoardMember[];
    reports: GovernanceReport[];
  };
  /** One list under one heading: the site no longer tells funding partners from implementing ones. */
  partners: {
    items: Partner[];
  };
}

/* ----------------------------------------------------------------------------
 * Site settings, stored in site_settings (key = "general" / "home").
 * ------------------------------------------------------------------------- */

export interface SocialLinks {
  facebook: string;
  instagram: string;
  x: string;
  threads: string;
  youtube: string;
  linkedin: string;
  telegram: string;
  tiktok: string;
}

/** Units of each currency that equal 1 USD. Every amount on the site is stored in USD and converted with these. */
export interface ExchangeRates {
  TRY: number;
  EUR: number;
  SAR: number;
}

export interface SiteSettings {
  logo: string;
  heroVideo: string;
  heroPoster: string;
  aboutHeroImage: string;
  /** Round photo beside "Who we are" on the About page. */
  aboutWhoImage: string;
  /** Tall capsule photo beside "Our story" on the About page. */
  aboutStoryImage: string;
  sectorsHeroImage: string;
  sectorsIndexImage: string;
  whereHeroImage: string;
  projectsHeroImage: string;
  phone: string;
  whatsapp: string;
  email: string;
  /** Google Maps link of the office (or a free-text query) opened by the "Directions" buttons. */
  mapsQuery: string;
  socials: SocialLinks;
  /** Shows the "demo payment" notices while no gateway is connected. */
  demoPaymentMode: boolean;
  /** Rates used to show amounts in Turkish lira, euro and Saudi riyal. */
  exchangeRates: ExchangeRates;
  /**
   * Master switch for every funding figure shown to visitors (raised, remaining, donors, progress).
   * Off until the association holds its fundraising permit.
   */
  showFunding: boolean;
  /** Ids of projects whose funding figures stay hidden even while the master switch is on. */
  fundingHiddenProjects: string[];
  /**
   * Master switch for everything about donating: the donate buttons and drawer, the bank accounts,
   * the currency picker and the /donate and /bank-accounts pages. Off until the association holds
   * its fundraising permit; while it is off the funding figures stay hidden too.
   */
  donationsEnabled: boolean;
}

export interface ImpactStory {
  id: string;
  projectSlug: string;
  iconName: string;
  title: LocalizedString;
  description: LocalizedString;
  image: string;
  gaugeHeader: LocalizedString;
  gaugeValue: LocalizedString;
  gaugeSub: LocalizedString;
  /** 0..1 */
  gaugeProgress: number;
  gaugeFootnote: LocalizedString;
}

/** One slide of the home page's opening section: a photo or a video, with optional text. */
export interface HeroSlide {
  id: string;
  type: 'image' | 'video';
  /** Hidden slides stay in the admin but are not shown to visitors. */
  active: boolean;
  /** The photo, or the video file. */
  src: string;
  /** Optional portrait version used on phones (same kind as `type`). */
  mobileSrc: string;
  /** Still shown behind a video while it loads and on slow connections. */
  poster: string;
  /** Focal point (0 to 100) that stays visible when the media is cropped. */
  focusX: number;
  focusY: number;
  /** All three are optional; the site's default opening text fills in when empty. */
  title: LocalizedString;
  description: LocalizedString;
  ctaLabel: LocalizedString;
  ctaHref: string;
  /**
   * Video slides only. The slide shows its poster with a play button and the video plays, with
   * sound, in a viewer when the visitor presses it, instead of looping muted behind the text.
   * `src` may then also be a YouTube link.
   */
  playOnClick: boolean;
  /** The whole slide is a link to `ctaHref` (a partner's logo, for example), not only the button. */
  linkSlide: boolean;
  /**
   * Photo slides only. The picture is shown whole on white instead of filling the slide, which
   * is what a logo needs. No text is drawn over such a slide; its title names it for screen readers.
   */
  contain: boolean;
}

export interface HomeContent {
  /** Paragraph above the impact stories on the home page. */
  impactHeadline: LocalizedString;
  impactStories: ImpactStory[];
  /** Opening slides. Empty means "use the opening video and poster from the site settings". */
  heroSlides: HeroSlide[];
}

/* ----------------------------------------------------------------------------
 * Media center (/media), stored in site_settings (key = "media").
 * ------------------------------------------------------------------------- */

/** A report or a publication: a PDF with an optional cover. */
export interface MediaDocument {
  id: string;
  title: LocalizedString;
  description: LocalizedString;
  /** Year or date text shown on the card, e.g. "2025". */
  year: string;
  cover: string;
  /** Uploaded PDF. */
  file: string;
  /** e.g. "3.4 MB"; filled automatically on upload. */
  size: string;
}

export interface MediaPhoto {
  id: string;
  image: string;
  caption: LocalizedString;
}

export interface MediaVideo {
  id: string;
  title: LocalizedString;
  description: LocalizedString;
  kind: 'youtube' | 'file';
  /** A YouTube link, or the uploaded video file. */
  url: string;
  /** Optional cover; YouTube videos fall back to the thumbnail YouTube provides. */
  cover: string;
  date: string;
  /** Optional: slug of the sector whose section on /sectors also shows this video. */
  sectorSlug: string;
  /** Optional: slug of the project whose page also shows this video. */
  projectSlug: string;
}

export interface MediaStory {
  id: string;
  title: LocalizedString;
  excerpt: LocalizedString;
  body: LocalizedString;
  image: string;
  location: LocalizedString;
  date: string;
  /** Slug of a related project (optional). */
  projectSlug: string;
}

export interface MediaCenterContent {
  reports: MediaDocument[];
  publications: MediaDocument[];
  photos: MediaPhoto[];
  videos: MediaVideo[];
  stories: MediaStory[];
}

/* ----------------------------------------------------------------------------
 * Admin
 * ------------------------------------------------------------------------- */

export type AdminRole = 'admin' | 'editor';

export interface AdminUser {
  id: string;
  email: string;
  role: AdminRole;
  createdAt: string;
  lastSignInAt: string | null;
}

export interface ContactMessage {
  id: string;
  reference: string;
  name: string;
  email: string;
  phone: string | null;
  topic: string;
  message: string;
  language: Language;
  status: 'new' | 'read' | 'archived';
  notes: string | null;
  createdAt: string;
}

export interface AuditEntry {
  id: number;
  actorId: string | null;
  actorEmail: string | null;
  action: string;
  tableName: string;
  recordId: string | null;
  summary: string | null;
  createdAt: string;
}

export interface MediaItem {
  /** Path inside the media bucket, e.g. images/1700000000-photo.jpg */
  path: string;
  name: string;
  url: string;
  size: number;
  mimeType: string;
  createdAt: string;
}
