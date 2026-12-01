"use client";

import { useVisibility } from "@/context/ContentContext";
import { QuickDonateDrawer } from "./QuickDonateDrawer";
import { DonationReceiptModal } from "./DonationReceiptModal";

/** The donation drawer and its receipt. Neither exists on the page while donating is switched off in the admin. */
export function DonationOverlays() {
  const { donations } = useVisibility();
  if (!donations) return null;
  return (
    <>
      <QuickDonateDrawer />
      <DonationReceiptModal />
    </>
  );
}
