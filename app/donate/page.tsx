import { DonationsGate } from "@/components/donation/DonationsGate";

/**
 * Page intentionally left empty: the previous design was removed on request
 * (2026-10-26) so it can be rebuilt from scratch. The site header and footer
 * come from app/layout.tsx. While donations are off in the site settings the
 * visitor is sent to the home page (DonationsGate).
 */
export default function DonatePage() {
  return (
    <DonationsGate>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24" />
    </DonationsGate>
  );
}
