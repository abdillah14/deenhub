// ─── Madhhab-Specific Rules ───────────────────────────────────────────────────
// Handles Awl (proportional reduction) and Radd (return of surplus)
// with madhhab-specific differences.

import type { Madhab } from "./inheritanceTypes";

export interface AwlResult {
  applied: boolean;
  originalDenominator: number;
  numeratorSum: number;
  adjustedDenominator: number; // = numeratorSum when awl applied
  explanation: string;
}

export interface RaddResult {
  applied: boolean;
  surplus: number; // amount left after fixed shares
  raddHeirs: string[]; // heir types that receive radd
  explanation: string;
}

/**
 * Awl (عول) — Proportional reduction when fixed shares exceed the estate.
 * All 4 madhahib agree on Awl.
 * When the sum of fixed share numerators (over a common denominator) exceeds
 * the denominator, each heir's share is reduced proportionally.
 *
 * Example: Husband (1/2) + 2 full sisters (2/3) = 3/6 + 4/6 = 7/6 > 1
 * Awl denominator becomes 7, each heir gets their numerator/7.
 */
export function computeAwl(
  numeratorSum: number,
  denominator: number,
  _madhab: Madhab,
): AwlResult {
  if (numeratorSum <= denominator) {
    return {
      applied: false,
      originalDenominator: denominator,
      numeratorSum,
      adjustedDenominator: denominator,
      explanation: "No Awl needed — fixed shares do not exceed the estate.",
    };
  }

  return {
    applied: true,
    originalDenominator: denominator,
    numeratorSum,
    adjustedDenominator: numeratorSum,
    explanation: `Awl applied: fixed shares sum to ${numeratorSum}/${denominator} which exceeds 1. Each heir's share is reduced proportionally. New denominator: ${numeratorSum}.`,
  };
}

/**
 * Radd (رد) — Return of surplus estate to fixed-share heirs when no asaba.
 * Madhhab differences:
 * - Hanafi: Radd applies to all fixed-share heirs EXCEPT the spouse.
 * - Maliki: No Radd — surplus goes to Bayt al-Mal (public treasury).
 * - Shafi'i: No Radd — surplus goes to Bayt al-Mal.
 * - Hanbali: Radd applies to all fixed-share heirs INCLUDING the spouse.
 */
export function computeRadd(
  surplus: number,
  fixedShareHeirs: string[],
  madhab: Madhab,
): RaddResult {
  if (surplus <= 0) {
    return {
      applied: false,
      surplus: 0,
      raddHeirs: [],
      explanation: "No surplus — Radd not applicable.",
    };
  }

  if (madhab === "maliki" || madhab === "shafii") {
    return {
      applied: false,
      surplus,
      raddHeirs: [],
      explanation: `Radd not applied in the ${madhab === "maliki" ? "Maliki" : "Shafi'i"} madhhab — surplus goes to Bayt al-Mal (public treasury).`,
    };
  }

  // Hanafi: Radd to all except spouse
  if (madhab === "hanafi") {
    const raddHeirs = fixedShareHeirs.filter(
      (h) => h !== "husband" && h !== "wife",
    );
    if (raddHeirs.length === 0) {
      return {
        applied: false,
        surplus,
        raddHeirs: [],
        explanation: "Hanafi: No Radd — only spouse heirs present, surplus goes to Bayt al-Mal.",
      };
    }
    return {
      applied: true,
      surplus,
      raddHeirs,
      explanation: `Hanafi Radd: Surplus returned proportionally to non-spouse fixed-share heirs (${raddHeirs.join(", ")}). Spouse excluded from Radd.`,
    };
  }

  // Hanbali: Radd to all fixed-share heirs including spouse
  if (madhab === "hanbali") {
    return {
      applied: true,
      surplus,
      raddHeirs: fixedShareHeirs,
      explanation: `Hanbali Radd: Surplus returned proportionally to all fixed-share heirs including spouse (${fixedShareHeirs.join(", ")}).`,
    };
  }

  return {
    applied: false,
    surplus,
    raddHeirs: [],
    explanation: "Radd not applicable.",
  };
}

/**
 * Returns the display name for a madhhab.
 */
export function getMadhabDisplayName(madhab: Madhab): string {
  const names: Record<Madhab, string> = {
    hanafi: "Hanafi",
    maliki: "Maliki",
    shafii: "Shafi'i",
    hanbali: "Hanbali",
  };
  return names[madhab];
}
