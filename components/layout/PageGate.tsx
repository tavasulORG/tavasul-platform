"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { EyeOff } from "lucide-react";
import { useContent } from "@/context/ContentContext";
import { useLanguage } from "@/context/LanguageContext";
import { usePreview } from "@/lib/previewBridge";
import { isPageVisible, pageKeyOf } from "@/lib/visibility";

/**
 * Stands between the layout and every page. A page the admin has hidden (إظهار وإخفاء) is
 * replaced by a short notice, so its address stops working for visitors even though nothing
 * links to it any more. The admin's preview frame still shows the page, to let it be prepared
 * before it is switched back on.
 */
export function PageGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { settings } = useContent();
  const preview = usePreview();

  const key = pageKeyOf(pathname ?? "/");
  if (key === null || preview.active || isPageVisible(settings, key)) return <>{children}</>;
  return <HiddenPageNotice />;
}

function HiddenPageNotice() {
  const { t } = useLanguage();
  return (
    <section className="mx-auto max-w-7xl px-4 py-24 text-center sm:px-6 sm:py-32 lg:px-8">
      {/* React lifts this into <head>: search engines drop the address while the page is hidden. */}
      <meta name="robots" content="noindex" />
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
        <EyeOff className="h-6 w-6" />
      </span>
      <h1 className="mt-6 font-brand text-2xl font-extrabold text-slate-900 sm:text-3xl">{t("pageHiddenTitle")}</h1>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-500">{t("pageHiddenDesc")}</p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary-500 px-7 py-3.5 text-sm font-black text-white transition-colors hover:bg-primary-600"
      >
        {t("pageHiddenBack")}
      </Link>
    </section>
  );
}
