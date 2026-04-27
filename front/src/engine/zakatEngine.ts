/**
 * Zakat al-Māl Calculation Engine
 * Follows authentic Islamic Fiqh rules for Zakat on wealth.
 *
 * Supported types:
 *  - cash   → currency-based (cash, savings, business, investments)
 *  - gold   → weight-based, Nisab = 85g gold
 *  - silver → weight-based, Nisab = 595g silver
 */

// ─── Constants ────────────────────────────────────────────────────────────────

/** Nisab for gold in grams (scholarly consensus) */
export const NISAB_GOLD_GRAMS = 85;

/** Nisab for silver in grams (scholarly consensus) */
export const NISAB_SILVER_GRAMS = 595;

/** Zakat rate: 2.5% = 1/40 */
export const ZAKAT_RATE = 0.025;

// ─── Types ────────────────────────────────────────────────────────────────────

export type ZakatType = "cash" | "gold" | "silver";
export type WeightUnit = "g" | "kg";

export interface ZakatInput {
  zakatType: ZakatType;

  // Cash-based fields (currency values)
  cash?: number;
  bankSavings?: number;
  businessAssets?: number;
  investments?: number;

  // Gold-based fields
  goldWeight?: number;
  goldUnit?: WeightUnit;
  goldPricePerGram?: number;

  // Silver-based fields
  silverWeight?: number;
  silverUnit?: WeightUnit;
  silverPricePerGram?: number;

  // Common fields
  debtsShortTerm: number;
  hasHeldForOneYear: boolean;
}

export interface ZakatBreakdown {
  // Cash
  cash?: number;
  bankSavings?: number;
  businessAssets?: number;
  investments?: number;
  totalCashWealth?: number;

  // Gold
  goldWeightGrams?: number;
  goldPricePerGram?: number;
  goldValue?: number;

  // Silver
  silverWeightGrams?: number;
  silverPricePerGram?: number;
  silverValue?: number;

  // Common
  totalWealth: number;
  debtsDeducted: number;
  netWealth: number;
  nisabThreshold: number;
  meetsNisab: boolean;
  meetsHawl: boolean;
}

export interface ZakatResult {
  zakatType: ZakatType;
  isZakatDue: boolean;
  netWealth: number;
  zakatAmount: number;
  nisabUsed: number;
  /** "currency" for cash type, "grams" for gold/silver */
  unit: "currency" | "grams";
  breakdown: ZakatBreakdown;
  explanation: string[];
}

// ─── Pure utility functions ───────────────────────────────────────────────────

/**
 * Convert a weight value to grams.
 * Returns 0 for invalid/negative inputs.
 */
export function convertToGrams(value: number, unit: WeightUnit): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return unit === "kg" ? value * 1000 : value;
}

/**
 * Calculate total gold value in currency.
 * goldWeightGrams × pricePerGram
 */
export function calculateGoldValue(goldWeightGrams: number, pricePerGram: number): number {
  if (!Number.isFinite(goldWeightGrams) || goldWeightGrams < 0) return 0;
  if (!Number.isFinite(pricePerGram) || pricePerGram <= 0) return 0;
  return goldWeightGrams * pricePerGram;
}

/**
 * Calculate total silver value in currency.
 * silverWeightGrams × pricePerGram
 */
export function calculateSilverValue(silverWeightGrams: number, pricePerGram: number): number {
  if (!Number.isFinite(silverWeightGrams) || silverWeightGrams < 0) return 0;
  if (!Number.isFinite(pricePerGram) || pricePerGram <= 0) return 0;
  return silverWeightGrams * pricePerGram;
}

/**
 * Sum all cash-based wealth components.
 */
export function calculateCashWealth(
  cash: number,
  bankSavings: number,
  businessAssets: number,
  investments: number,
): number {
  const sanitize = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);
  return sanitize(cash) + sanitize(bankSavings) + sanitize(businessAssets) + sanitize(investments);
}

/**
 * Deduct short-term debts from total wealth.
 * Net wealth cannot go below zero.
 */
export function applyDebtDeduction(totalWealth: number, debts: number): number {
  const safeDebts = Number.isFinite(debts) && debts > 0 ? debts : 0;
  return Math.max(0, totalWealth - safeDebts);
}

/**
 * Check whether net wealth meets the Nisab threshold.
 *
 * For cash type: nisabValue must be provided in currency (caller converts).
 * For gold type: compare netWealth (in grams) against NISAB_GOLD_GRAMS.
 * For silver type: compare netWealth (in grams) against NISAB_SILVER_GRAMS.
 *
 * NOTE: For cash, the nisabValue is the monetary equivalent of the chosen
 * Nisab standard (gold or silver) — the caller must supply it.
 */
export function checkNisab(
  zakatType: ZakatType,
  netWealth: number,
  nisabValue: number,
): boolean {
  if (!Number.isFinite(netWealth) || netWealth <= 0) return false;
  if (!Number.isFinite(nisabValue) || nisabValue <= 0) return false;
  return netWealth >= nisabValue;
}

/**
 * Calculate Zakat amount: 2.5% of net zakatable wealth.
 * Returns 0 if not eligible.
 */
export function calculateZakat(netWealth: number, isEligible: boolean): number {
  if (!isEligible || !Number.isFinite(netWealth) || netWealth <= 0) return 0;
  return netWealth * ZAKAT_RATE;
}

// ─── Main engine function ─────────────────────────────────────────────────────

/**
 * Full Zakat al-Māl calculation.
 *
 * For cash type, nisabCashEquivalent must be provided — it is the monetary
 * value of the Nisab standard the user has chosen (e.g. 85g × gold price,
 * or 595g × silver price). This keeps the engine pure and testable.
 */
export function computeZakat(
  input: ZakatInput,
  /**
   * Required only when zakatType = "cash".
   * Provide the Nisab in the same currency as the cash inputs.
   * e.g. 85 × goldPricePerGram  OR  595 × silverPricePerGram
   */
  nisabCashEquivalent?: number,
): ZakatResult {
  const explanation: string[] = [];
  const { zakatType, debtsShortTerm, hasHeldForOneYear } = input;

  // ── Step 1: Hawl check ──────────────────────────────────────────────────────
  if (!hasHeldForOneYear) {
    explanation.push("Hawl condition not met: wealth has not been held for one full lunar year.");
    explanation.push("No Zakat is due.");
    return buildNoZakatResult(zakatType, explanation);
  }
  explanation.push("Hawl condition met: wealth held for one full lunar year (✓).");

  // ── Step 2: Calculate total wealth by type ──────────────────────────────────
  let totalWealth = 0;
  const breakdown: Partial<ZakatBreakdown> = {};

  if (zakatType === "cash") {
    explanation.push("Cash-based Zakat calculation selected.");
    const c = sanitizeNum(input.cash);
    const b = sanitizeNum(input.bankSavings);
    const ba = sanitizeNum(input.businessAssets);
    const inv = sanitizeNum(input.investments);
    totalWealth = calculateCashWealth(c, b, ba, inv);
    breakdown.cash = c;
    breakdown.bankSavings = b;
    breakdown.businessAssets = ba;
    breakdown.investments = inv;
    breakdown.totalCashWealth = totalWealth;
    explanation.push(
      `Cash wealth components: Cash=${c}, Bank Savings=${b}, Business Assets=${ba}, Investments=${inv}.`,
    );
    explanation.push(`Total cash wealth: ${totalWealth.toFixed(2)}.`);
  } else if (zakatType === "gold") {
    explanation.push("Gold-based Zakat calculation selected.");
    const unit = input.goldUnit ?? "g";
    const rawWeight = sanitizeNum(input.goldWeight);
    const grams = convertToGrams(rawWeight, unit);
    const pricePerGram = sanitizeNum(input.goldPricePerGram);

    if (unit === "kg") {
      explanation.push(`Gold weight converted from kg to grams: ${rawWeight} kg → ${grams} g.`);
    } else {
      explanation.push(`Gold weight: ${grams} g.`);
    }

    totalWealth = calculateGoldValue(grams, pricePerGram);
    breakdown.goldWeightGrams = grams;
    breakdown.goldPricePerGram = pricePerGram;
    breakdown.goldValue = totalWealth;
    explanation.push(
      `Gold value: ${grams} g × ${pricePerGram}/g = ${totalWealth.toFixed(2)}.`,
    );
  } else {
    // silver
    explanation.push("Silver-based Zakat calculation selected.");
    const unit = input.silverUnit ?? "g";
    const rawWeight = sanitizeNum(input.silverWeight);
    const grams = convertToGrams(rawWeight, unit);
    const pricePerGram = sanitizeNum(input.silverPricePerGram);

    if (unit === "kg") {
      explanation.push(`Silver weight converted from kg to grams: ${rawWeight} kg → ${grams} g.`);
    } else {
      explanation.push(`Silver weight: ${grams} g.`);
    }

    totalWealth = calculateSilverValue(grams, pricePerGram);
    breakdown.silverWeightGrams = grams;
    breakdown.silverPricePerGram = pricePerGram;
    breakdown.silverValue = totalWealth;
    explanation.push(
      `Silver value: ${grams} g × ${pricePerGram}/g = ${totalWealth.toFixed(2)}.`,
    );
  }

  // ── Step 3: Debt deduction ──────────────────────────────────────────────────
  const safeDebts = sanitizeNum(debtsShortTerm);
  const netWealth = applyDebtDeduction(totalWealth, safeDebts);
  breakdown.totalWealth = totalWealth;
  breakdown.debtsDeducted = safeDebts;
  breakdown.netWealth = netWealth;

  if (safeDebts > 0) {
    explanation.push(
      `Short-term debts deducted: ${totalWealth.toFixed(2)} − ${safeDebts.toFixed(2)} = ${netWealth.toFixed(2)}.`,
    );
  } else {
    explanation.push(`No debts to deduct. Net wealth: ${netWealth.toFixed(2)}.`);
  }

  // ── Step 4: Nisab threshold ─────────────────────────────────────────────────
  let nisabValue: number;
  let nisabLabel: string;
  const unit: "currency" | "grams" = zakatType === "cash" ? "currency" : "grams";

  if (zakatType === "gold") {
    nisabValue = NISAB_GOLD_GRAMS;
    nisabLabel = `${NISAB_GOLD_GRAMS}g of gold`;
    explanation.push(`Nisab threshold (gold standard): ${NISAB_GOLD_GRAMS} grams of gold.`);
    // For gold, compare weight in grams directly
    const goldGrams = breakdown.goldWeightGrams ?? 0;
    const safeGoldDebts = safeDebts > 0 && pricePerGramFromBreakdown(breakdown, "gold") > 0
      ? safeDebts / pricePerGramFromBreakdown(breakdown, "gold")
      : 0;
    const netGoldGrams = Math.max(0, goldGrams - safeGoldDebts);
    const meetsNisab = netGoldGrams >= NISAB_GOLD_GRAMS;
    breakdown.nisabThreshold = NISAB_GOLD_GRAMS;
    breakdown.meetsNisab = meetsNisab;
    breakdown.meetsHawl = true;

    if (!meetsNisab) {
      explanation.push(
        `Net gold (${netGoldGrams.toFixed(2)} g) is below Nisab (${NISAB_GOLD_GRAMS} g). No Zakat due.`,
      );
      return buildResult(zakatType, false, netWealth, 0, nisabValue, unit, breakdown as ZakatBreakdown, explanation);
    }
    explanation.push(
      `Net gold (${netGoldGrams.toFixed(2)} g) meets Nisab threshold of ${nisabLabel} (✓).`,
    );
  } else if (zakatType === "silver") {
    nisabValue = NISAB_SILVER_GRAMS;
    nisabLabel = `${NISAB_SILVER_GRAMS}g of silver`;
    explanation.push(`Nisab threshold (silver standard): ${NISAB_SILVER_GRAMS} grams of silver.`);
    const silverGrams = breakdown.silverWeightGrams ?? 0;
    const safeDebtsGrams = safeDebts > 0 && pricePerGramFromBreakdown(breakdown, "silver") > 0
      ? safeDebts / pricePerGramFromBreakdown(breakdown, "silver")
      : 0;
    const netSilverGrams = Math.max(0, silverGrams - safeDebtsGrams);
    const meetsNisab = netSilverGrams >= NISAB_SILVER_GRAMS;
    breakdown.nisabThreshold = NISAB_SILVER_GRAMS;
    breakdown.meetsNisab = meetsNisab;
    breakdown.meetsHawl = true;

    if (!meetsNisab) {
      explanation.push(
        `Net silver (${netSilverGrams.toFixed(2)} g) is below Nisab (${NISAB_SILVER_GRAMS} g). No Zakat due.`,
      );
      return buildResult(zakatType, false, netWealth, 0, nisabValue, unit, breakdown as ZakatBreakdown, explanation);
    }
    explanation.push(
      `Net silver (${netSilverGrams.toFixed(2)} g) meets Nisab threshold of ${nisabLabel} (✓).`,
    );
  } else {
    // cash — caller supplies the Nisab directly in currency
    const nisabCash = sanitizeNum(nisabCashEquivalent);
    nisabValue = nisabCash;
    nisabLabel = `${nisabCash.toFixed(2)} (in ${input.zakatType === "cash" ? "currency" : "currency"})`;
    explanation.push(`Nisab threshold (cash): ${nisabCash.toFixed(2)}.`);
    const meetsNisab = checkNisab("cash", netWealth, nisabCash);
    breakdown.nisabThreshold = nisabCash;
    breakdown.meetsNisab = meetsNisab;
    breakdown.meetsHawl = true;

    if (!meetsNisab) {
      explanation.push(
        `Net wealth (${netWealth.toFixed(2)}) is below Nisab (${nisabLabel}). No Zakat due.`,
      );
      return buildResult(zakatType, false, netWealth, 0, nisabValue, unit, breakdown as ZakatBreakdown, explanation);
    }
    explanation.push(
      `Net wealth (${netWealth.toFixed(2)}) meets Nisab threshold of ${nisabLabel} (✓).`,
    );
  }

  // ── Step 5: Calculate Zakat ─────────────────────────────────────────────────
  const zakatAmount = calculateZakat(netWealth, true);
  explanation.push(`Zakat calculated at 2.5% (1/40): ${netWealth.toFixed(2)} × 2.5% = ${zakatAmount.toFixed(2)}.`);

  return buildResult(
    zakatType,
    true,
    netWealth,
    zakatAmount,
    nisabValue,
    unit,
    breakdown as ZakatBreakdown,
    explanation,
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function sanitizeNum(n: number | undefined): number {
  if (n === undefined || n === null) return 0;
  if (!Number.isFinite(n) || n < 0) return 0;
  return n;
}

function pricePerGramFromBreakdown(
  breakdown: Partial<ZakatBreakdown>,
  metal: "gold" | "silver",
): number {
  return metal === "gold"
    ? (breakdown.goldPricePerGram ?? 0)
    : (breakdown.silverPricePerGram ?? 0);
}

function buildNoZakatResult(zakatType: ZakatType, explanation: string[]): ZakatResult {
  return {
    zakatType,
    isZakatDue: false,
    netWealth: 0,
    zakatAmount: 0,
    nisabUsed: 0,
    unit: zakatType === "cash" ? "currency" : "grams",
    breakdown: {
      totalWealth: 0,
      debtsDeducted: 0,
      netWealth: 0,
      nisabThreshold: 0,
      meetsNisab: false,
      meetsHawl: false,
    },
    explanation,
  };
}

function buildResult(
  zakatType: ZakatType,
  isZakatDue: boolean,
  netWealth: number,
  zakatAmount: number,
  nisabUsed: number,
  unit: "currency" | "grams",
  breakdown: ZakatBreakdown,
  explanation: string[],
): ZakatResult {
  return { zakatType, isZakatDue, netWealth, zakatAmount, nisabUsed, unit, breakdown, explanation };
}
