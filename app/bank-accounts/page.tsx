import { BanksHero } from "@/components/bank-accounts/BanksHero";
import { BanksLedger } from "@/components/bank-accounts/BanksLedger";
import { BanksSteps } from "@/components/bank-accounts/BanksSteps";
import { BanksNotes } from "@/components/bank-accounts/BanksNotes";
import { BanksCta } from "@/components/bank-accounts/BanksCta";
import { DonationsGate } from "@/components/donation/DonationsGate";

/**
 * Bank accounts page: the official beneficiary card, a currency-filtered ledger with a transfer
 * sheet (#accounts), the three steps of a transfer donation, notes with a trust panel, and a CTA.
 * Account data lives in data/bankAccounts.ts; copy in the bank* keys of data/translations.ts.
 * These are donation accounts: while donations are off in the site settings the page shows
 * nothing and sends the visitor to the home page (DonationsGate).
 */
export default function BankAccountsPage() {
  return (
    <DonationsGate>
      <div>
        <BanksHero />
        <BanksLedger />
        <BanksSteps />
        <BanksNotes />
        <BanksCta />
      </div>
    </DonationsGate>
  );
}
