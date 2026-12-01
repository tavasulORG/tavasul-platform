# Tavasul platform

Next.js 16 site of Tavasul Relief and Development Association with a built-in admin panel on Supabase.

```bash
npm install
npm run dev      # http://localhost:3000
```

Environment (`.env.local`):

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...   # server only: used by the admin API routes
NEXT_PUBLIC_SUPABASE_PROXY=off  # optional: turns off the /_sb proxy (see "Works on every network")
```

## Works on every network

Some networks block `*.supabase.co` or Google. The browser therefore never talks to either:

- Fonts (Inter, Alexandria, Noto Kufi Arabic) are self-hosted in `public/fonts` and declared in `app/globals.css`; there is no `fonts.googleapis.com` link.
- Supabase calls from the browser (content, projects, admin sign-in) go to the site's own `/_sb/*`, which `next.config.ts` forwards to the project; `lib/supabase.ts` points the client there and falls back to the direct address if the host cannot forward. Uploaded files shown in raw `<img>`, `<video>` or download links use `assetUrl()` from `lib/assets.ts` for the same reason. On a host that cannot forward requests (static hosting) set `NEXT_PUBLIC_SUPABASE_PROXY=off`.
- `next build` / `next dev` work with Turbopack; if its PostCSS worker fails to start on Windows (`0xc0000142`), run `npx next dev --webpack`.

## Hosting (Cloudflare Workers)

The site runs on Cloudflare Workers through [OpenNext](https://opennext.js.org/cloudflare); the Worker is called `tawasul`.

- `wrangler.jsonc` describes the Worker. `open-next.config.ts` serves the prerendered pages from the files of the build, so only the `[slug]` / `[id]` pages and `/api/admin/*` start the Next.js server.
- Cloudflare builds and deploys every push to the production branch (Workers & Pages > tawasul > Settings > Builds): build command `npx opennextjs-cloudflare build`, deploy command `npx wrangler deploy`. Every other branch gets its own preview address (same build command, then `npx wrangler preview`).
- `SUPABASE_SERVICE_ROLE_KEY` is a secret of the Worker (Settings > Variables and secrets). The build does not need it: `lib/supabaseAdmin.ts` reads it on the first admin request. Add `ADMIN_EMAILS` as a secret too, because a deploy replaces plain variables with the ones in `wrangler.jsonc`. Previews have no service role key, so `/admin` only works on the production address.
- From a computer: `npm run preview` runs the Worker locally and `npm run deploy` builds and deploys it (after `npx wrangler login`).
- Static files are served without running the Worker, so their headers come from `public/_headers`. `next/image` is resized by Cloudflare Images through the `IMAGES` binding.
- The Worker has no project files at run time: a route that needs one must get it another way (see `schemaSql()` in `app/api/admin/bootstrap/route.ts`).

## Admin panel (`/admin`)

First run, once:

1. Run `supabase/schema.sql` in the Supabase SQL editor (tables, policies, the `media` storage bucket). The login page shows these steps with a copy button until the tables exist.
2. Open `/admin/login` and create the first admin account.
3. On the dashboard click **استيراد المحتوى الافتراضي** to copy the content shipped in `data/*.ts` into the database.

What it manages, each with a live preview of the real page before saving:

| Section | Table | Site pages |
| --- | --- | --- |
| نصوص الموقع (ar / tr / en) | `translations` | all |
| الصفحة الرئيسية (opening slides: photos or videos with a phone version and focus point; impact stories, which now show only in the media centre) | `site_settings` (`home`) | `/` |
| المركز الإعلامي (reports, publications, photos, videos, success stories) | `site_settings` (`media`) | `/media` |
| عن تواصل (story, vision, goals, values, board, reports, partners as one list) | `organization_info` | `/about` |
| مجالات العمل · أين نعمل · المشاريع · الحسابات البنكية | `sectors` · `regions` · `projects` · `bank_accounts` | `/sectors` · `/where-we-work` · `/projects` · `/bank-accounts` |
| مكتبة الوسائط (upload from device) | Storage bucket `media` | — |
| الرسائل الواردة · التبرعات | `contact_messages` · `donations` | — |
| إعدادات الموقع · المستخدمون والصلاحيات · سجل النشاط | `site_settings` · Supabase Auth · `admin_audit_log` | — |

Home page pieces worth knowing:

- **Opening slider** (`components/home/HeroSlider.tsx`): a video slide either loops muted behind the text or, with **فيديو يُشغَّل بالضغط** (`playOnClick`), shows its poster with a play button and plays with sound in the media centre's viewer. **الضغط على الشريحة كلها يفتح الرابط** (`linkSlide`) turns a slide into one big link, and **صورة كاملة على خلفية بيضاء** (`contain`) shows a photo whole on white with no text over it; the two together make a partner's logo that opens the partner's site. Until slides are saved in the admin, the site shows the ones in `data/homeContent.ts`: photos of projects carried out (`public/images/field`, each with a portrait cut for phones), the four need stories of the media centre, and the logo of the partner foundation in Yemen. There is no opening video any more; with no visible slide at all the poster of the site settings is shown.
- **لماذا تواصل؟** (`components/home/TrustJourney.tsx`): the six points of the association's profile, texts `whyPoint1..6`. The wave is computed from the list of points, so adding or removing one needs no geometry.
- **شركاؤنا** (`components/home/PartnersMarquee.tsx`): a moving strip of the logos of the partners that have one. Partners are one list (`organization_info.partners.items`; rows saved earlier with `funding` / `implementing` are still read), shown under one heading on `/about`.
- The impact-story section is not rendered on the home page any more (the association asked to hide it); its stories still feed the media centre.
- A sector can carry a second photo for the two-photo layout on `/sectors` (**صورة ثانية** in the sector editor), kept inside the `stats` JSON of the `sectors` table.

Roles: **admin** (everything) and **editor** (content, media, messages). The role is stored in the user's `app_metadata.role`; `ADMIN_EMAILS` (comma separated) can grant admin to extra emails.

Project funding: every project card (home, `/projects`, `/where-we-work`) shows **مدفوع / متبقي** with a progress bar, computed from `goal_amount` and `raised_amount` by `lib/funding.ts`. In `/admin/projects` the **التمويل** column shows paid, remaining and goal; **تحديث التمويل** edits goal, paid and donors in a small dialog, with "add an amount that just arrived" for bank transfers or cash. The same fields sit in the project editor with a live summary, and paid may not exceed the goal. Online donations still raise `raised_amount` automatically through `apply_donation()`.

Donations switch: the association has no fundraising permit yet, so everything about donating is **off by default** and nothing of it reaches visitors: the donate buttons and drawer, the bank accounts (the home section, `/bank-accounts`, every link to it), the currency picker, the "urgent projects" section of the home page, the donor desk, donation topic and donation questions on `/contact`, and the funding figures below. `/donate` and `/bank-accounts` send the visitor to the home page (`components/donation/DonationsGate.tsx`). The switch is **تفعيل التبرعات على الموقع** in Settings > الدفع والتمويل, stored as `site_settings.general.donationsEnabled` and read through `isDonationsEnabled` (`lib/funding.ts`) and `useDonation().donationsEnabled`; a new donate button must sit behind it. Texts that ask for donations have a neutral twin under `<key>NoDonations` (`data/translations.ts`): while the switch is off `t(key)` returns the twin (`context/LanguageContext.tsx`), and the admin edits the twins under **نصوص بديلة والتبرعات متوقفة**.

Showing the funding figures: the association has no fundraising permit yet, so the figures (raised, remaining, donors, progress, and the totals in the `/projects` cover) are **hidden from visitors by default**. A site-wide switch sits at the top of `/admin/projects` (and in Settings > الدفع والتمويل), and **تحديث التمويل** has a switch for one project. They are stored in `site_settings.general` (`showFunding`, `fundingHiddenProjects`); a figure shows only when both allow it and donations are on (`isFundingVisible` in `lib/funding.ts`). Cards and pages keep everything else.

Currencies and page photos: the visitor's currency choice converts every amount (kept in USD) with the rates typed in Settings > الدفع والتمويل (`site_settings.general.exchangeRates`, units per 1 USD, read by `context/DonationContext.tsx`). The photos of the pages (covers, and the two photos of the About page beside "من نحن" and "قصتنا") are chosen in Settings > صور الصفحات; a cleared photo falls back to the shipped file (`rowsToSettings`). Texts that no page uses any more are listed in `UNUSED_TEXT_KEYS` (`data/translationGroups.ts`) and hidden from the text editor; keep that list in step when a page stops using a text.

Social media: the links are typed in Settings > بيانات التواصل (Facebook, Instagram, X, Threads, YouTube, Telegram, TikTok, LinkedIn). Their icons (`components/layout/SocialLinks.tsx`) appear in the top bar, the footer and the contact page, only for platforms that have a link.

How it fits together:

- `context/ContentContext.tsx` loads sectors, regions, bank accounts, organization info and settings from Supabase, with `data/*.ts` as the fallback. `context/LanguageContext.tsx` does the same for texts and `context/DonationContext.tsx` for projects.
- `lib/previewBridge.ts`: the admin embeds a page with `?preview=1` in an iframe and posts the unsaved draft; the providers above render the draft instead of the saved data.
- `app/api/admin/*`: all writes go through these routes with the service role key after verifying the admin's token (`lib/adminAuth.ts`); `lib/adminTables.ts` is the allowlist.
- `components/admin/SchemaForm.tsx` renders every editor from a field schema; `components/admin/editors/*` hold the schemas per content type.
