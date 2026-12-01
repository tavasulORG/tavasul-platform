"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useContent } from "@/context/ContentContext";
import { isDonationsEnabled } from "@/lib/funding";

/**
 * Wraps the pages that exist only for donating (/donate, /bank-accounts). While donations are
 * off in the site settings it renders nothing and sends the visitor to the home page.
 * The settings arrive from the database after the first paint, so it waits for that answer
 * (or a few seconds, when the database does not answer) before leaving the page.
 */
export function DonationsGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { settings, isDbLoaded } = useContent();
  const enabled = isDonationsEnabled(settings);

  useEffect(() => {
    if (enabled) return;
    if (isDbLoaded) {
      router.replace("/");
      return;
    }
    const timer = setTimeout(() => router.replace("/"), 4000);
    return () => clearTimeout(timer);
  }, [enabled, isDbLoaded, router]);

  if (!enabled) return null;
  return <>{children}</>;
}
