import type { Metadata } from "next";
import "./globals.css";
import { LanguageProvider } from "@/context/LanguageContext";
import { ContentProvider } from "@/context/ContentContext";
import { DonationProvider } from "@/context/DonationContext";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PageGate } from "@/components/layout/PageGate";
import { DonationOverlays } from "@/components/donation/DonationOverlays";
import { assetUrl } from "@/lib/assets";
import { loadSiteSettings } from "@/lib/siteSettingsServer";

/**
 * The browser-tab icon is the emblem of the association's logo: three files in /public, built
 * from the logo by scripts/build-favicon.mjs. An image chosen in the admin (Settings > الشعار
 * والهوية > أيقونة المتصفح) replaces them.
 */
export async function generateMetadata(): Promise<Metadata> {
  const { favicon } = await loadSiteSettings();
  const custom = assetUrl(favicon);
  return {
    title: "جمعية تواصل للإغاثة والتنمية | Tavasul Derneği",
    description: "المنصة الرسمية لجمعية تواصل للإغاثة والتنمية - إسطنبول، تركيا - ترخيص رقم: 34-292-049. برامج إغاثية وتنموية ومشاريع مستدامة في تركيا واليمن وسوريا وفلسطين وأفريقيا.",
    keywords: "تواصل للإغاثة والتنمية, تبرع, كفالة أيتام, مشاريع إنسانية, غزة, اليمن, تركيا, Tavasul Derneği",
    icons: custom
      ? { icon: custom, apple: custom }
      : {
          icon: [
            { url: "/favicon.ico", sizes: "48x48" },
            { url: "/icon.png", type: "image/png", sizes: "192x192" },
          ],
          apple: [{ url: "/apple-icon.png", type: "image/png", sizes: "180x180" }],
        },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Read on the server so the first HTML already respects what the admin has hidden.
  const settings = await loadSiteSettings();

  return (
    <html lang="ar" dir="rtl">
      <head>
        {/* Fonts are self-hosted (see app/globals.css): nothing here talks to a third-party domain. */}
        <link rel="preload" href="/fonts/noto-kufi-arabic-arabic.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body className="antialiased min-h-screen flex flex-col justify-between selection:bg-primary-500 selection:text-white">
        <LanguageProvider>
          <ContentProvider initialSettings={settings}>
            <DonationProvider>
              <Navbar />
              <main className="flex-1">
                <PageGate>{children}</PageGate>
              </main>
              <Footer />
              <DonationOverlays />
            </DonationProvider>
          </ContentProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
