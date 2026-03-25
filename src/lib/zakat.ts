export function parseMoney(raw: string): number {
  const n = parseFloat(raw.replace(/,/g, ""));
  return Number.isFinite(n) ? Math.max(0, n) : 0;
}

export function calculateZakatDue(cash: number, gold: number, silver: number, debts: number): number {
  const net = Math.max(0, cash + gold + silver - debts);
  return net * 0.025;
}
