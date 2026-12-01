import { BankAccount } from "@/types";

/**
 * Official accounts from the association's organizational profile.
 * The profile lists no SWIFT code or branch, so those stay empty (and hidden on the site)
 * until they are filled in from the admin panel.
 */
export const bankAccountsData: BankAccount[] = [
  {
    id: "bank-ziraat-katilim-try",
    bankName: "Ziraat Katılım Bankası",
    accountHolder: "TAVASUL YARDIM VE KALKINMA DERNEĞİ",
    currency: "TRY",
    iban: "TR42 0020 9000 0225 8038 0000 01",
    swiftCode: "",
    branchName: "",
    iconColor: "#059669",
  },
  {
    id: "bank-ziraat-katilim-usd",
    bankName: "Ziraat Katılım Bankası",
    accountHolder: "TAVASUL YARDIM VE KALKINMA DERNEĞİ",
    currency: "USD",
    iban: "TR15 0020 9000 0225 8038 0000 02",
    swiftCode: "",
    branchName: "",
    iconColor: "#0284c7",
  },
  {
    id: "bank-ziraat-katilim-eur",
    bankName: "Ziraat Katılım Bankası",
    accountHolder: "TAVASUL YARDIM VE KALKINMA DERNEĞİ",
    currency: "EUR",
    iban: "TR85 0020 9000 0225 8038 0000 03",
    swiftCode: "",
    branchName: "",
    iconColor: "#4f46e5",
  },
  {
    id: "bank-ziraat-try",
    bankName: "Ziraat Bankası",
    accountHolder: "TAVASUL YARDIM VE KALKINMA DERNEĞİ",
    currency: "TRY",
    iban: "TR90 0001 0019 4498 1762 3850 01",
    swiftCode: "",
    branchName: "",
    iconColor: "#dc2626",
  },
  {
    id: "bank-ziraat-usd",
    bankName: "Ziraat Bankası",
    accountHolder: "TAVASUL YARDIM VE KALKINMA DERNEĞİ",
    currency: "USD",
    iban: "TR63 0001 0019 4498 1762 3850 02",
    swiftCode: "",
    branchName: "",
    iconColor: "#0284c7",
  },
  {
    id: "bank-ziraat-eur",
    bankName: "Ziraat Bankası",
    accountHolder: "TAVASUL YARDIM VE KALKINMA DERNEĞİ",
    currency: "EUR",
    iban: "TR36 0001 0019 4498 1762 3850 03",
    swiftCode: "",
    branchName: "",
    iconColor: "#4f46e5",
  },
];
