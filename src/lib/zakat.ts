export function parseMoney(raw: string): number {
  const n = parseFloat(raw.replace(/,/g, ""));
  return Number.isFinite(n) ? Math.max(0, n) : 0;
}

export function calculateZakatDue(cash: number, gold: number, silver: number, debts: number): number {
  const net = Math.max(0, cash + gold + silver - debts);
  return net * 0.025;
}

/** 2.5% on net zakatable amount (single asset bucket). */
export function zakatFromNet(net: number): number {
  return Math.max(0, net) * 0.025;
}

export function formatZakatMoney(amount: number, currencyCode: string): string {
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: currencyCode,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currencyCode}`;
  }
}

/** Convert weight to grams from g or kg. */
export function weightToGrams(value: number, unit: "g" | "kg"): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return unit === "kg" ? value * 1000 : value;
}

/** Value of metal = grams × price per gram (same currency). */
export function metalValueFromGrams(grams: number, pricePerGram: number): number {
  return Math.max(0, grams) * Math.max(0, pricePerGram);
}
