/** ISO 4217 codes used in the money calculator (display + Intl formatting). */
export const ZAKAT_CURRENCIES = [
  { code: "USD", symbol: "$" },
  { code: "EUR", symbol: "€" },
  { code: "TZS", symbol: "TSh" },
  { code: "BIF", symbol: "FBu" },
  { code: "RWF", symbol: "RF" },
  { code: "KES", symbol: "KSh" },
] as const;

export type ZakatCurrencyCode = (typeof ZAKAT_CURRENCIES)[number]["code"];
