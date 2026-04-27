/**
 * Zakat utility helpers + re-exports from the Zakat engine.
 * Import the engine directly for full calculation: src/engine/zakatEngine.ts
 */

// Re-export the full engine so screens can import from one place
export * from "../engine/zakatEngine";

// ─── Formatting helpers ───────────────────────────────────────────────────────

export function parseMoney(raw: string): number {
  const n = parseFloat(raw.replace(/,/g, ""));
  return Number.isFinite(n) ? Math.max(0, n) : 0;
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

/** Legacy helper — kept for backward compatibility. */
export function zakatFromNet(net: number): number {
  return Math.max(0, net) * 0.025;
}

/** Legacy helper — kept for backward compatibility. */
export function calculateZakatDue(
  cash: number,
  gold: number,
  silver: number,
  debts: number,
): number {
  const net = Math.max(0, cash + gold + silver - debts);
  return net * 0.025;
}
