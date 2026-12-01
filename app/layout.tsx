import type { Metadata } from "next";
import "./globals.css";
import { LanguageProvider } from "@/context/LanguageContext";
import { ContentProvider } from "@/context/ContentContext";
import { DonationProvider } from "@/context/DonationContext";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { QuickDonateDrawer } from "@/components/donation/QuickDonateDrawer";
import { DonationReceiptModal } from "@/components/donation/DonationReceiptModal";

export const metadata: Metadata = {
  title: "جمعية تواصل للإغاثة والتنمية | Tavasul Derneği",
  description: "المنصة الرسمية لجمعية تواصل للإغاثة والتنمية - إسطنبول، تركيا - ترخيص رقم: 34-292-049. برامج إغاثية وتنموية ومشاريع مستدامة في تركيا واليمن وسوريا وفلسطين وأفريقيا.",
  keywords: "تواصل للإغاثة والتنمية, إغاثة, تنمية, مشاريع إنسانية, غزة, اليمن, تركيا, Tavasul Derneği",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        {/* Fonts are self-hosted (see app/globals.css): nothing here talks to a third-party domain. */}
        <link rel="preload" href="/fonts/noto-kufi-arabic-arabic.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body className="antialiased min-h-screen flex flex-col justify-between selection:bg-primary-500 selection:text-white">
        {/* ContentProvider is outermost: the language provider reads the site settings from it. */}
        <ContentProvider>
          <LanguageProvider>
            <DonationProvider>
              <Navbar />
              <main className="flex-1">{children}</main>
              <Footer />
              <QuickDonateDrawer />
              <DonationReceiptModal />
            </DonationProvider>
          </LanguageProvider>
        </ContentProvider>
      </body>
    </html>
  );
}

