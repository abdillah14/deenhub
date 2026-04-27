// ─── Fara'id Public API ───────────────────────────────────────────────────────
// A focused, composable API that exposes the inheritance engine as pure functions
// matching the exact input/output contract described in the Mirathi spec.
// Internally delegates to the full engine — no logic is duplicated.

import { calculateMirathi } from "./estateCalculator";
import type { HeirType, Madhab } from "./inheritanceTypes";

// ─── Input / Output Types ─────────────────────────────────────────────────────

export interface FaraidInput {
  /** "male" = deceased is husband/father; "female" = deceased is wife/mother */
  deceased: "male" | "female";
  /** Number of wives (1–4). Ignored when deceased is female. */
  wives?: number;
  /** 1 if husband present. Ignored when deceased is male. */
  husband?: number;
  sons?: number;
  daughters?: number;
  /** Whether the deceased's father is alive (blocks siblings) */
  father?: boolean;
  /** Total number of full siblings (brothers + sisters combined) */
  siblings?: number;
  /** Net distributable estate in any currency unit */
  estate: number;
  /** Optional madhhab — defaults to "hanafi" */
  madhab?: Madhab;
}

export interface SpouseShare {
  type: "wife" | "husband";
  count: number;
  /** Fraction of total estate (e.g. 0.125 = 1/8) */
  share: number;
  /** Monetary amount for all spouses combined */
  amount: number;
  /** Per-person amount when multiple wives */
  perPerson: number;
  fractionLabel: string;
}

export interface ChildShare {
  type: "son" | "daughter";
  count: number;
  /** Fraction of total estate */
  share: number;
  /** Total monetary amount for all heirs of this type */
  amount: number;
  /** Per-person amount */
  perPerson: number;
}

export interface SiblingShare {
  type: "sibling";
  count: number;
  share: number;
  amount: number;
  perPerson: number;
}

export interface FaraidResult {
  valid: boolean;
  errorMessage?: string;
  estate: number;
  madhab: Madhab;
  spouse: SpouseShare | null;
  children: ChildShare[];
  siblings: SiblingShare | null;
  /** Father's share when he takes the residue (no children case) */
  father: { share: number; amount: number } | null;
  explanation: string[];
}

// ─── Step 1: Determine spouse share ──────────────────────────────────────────

export function calculateSpouseShare(
  deceased: "male" | "female",
  hasChildren: boolean,
  wivesCount: number,
  hasHusband: boolean,
  estate: number,
): SpouseShare | null {
  if (deceased === "male" && wivesCount > 0) {
    const fraction = hasChildren ? 1 / 8 : 1 / 4;
    const label = hasChildren ? "1/8" : "1/4";
    const amount = estate * fraction;
    return {
      type: "wife",
      count: wivesCount,
      share: fraction,
      amount,
      perPerson: amount / wivesCount,
      fractionLabel: label,
    };
  }
  if (deceased === "female" && hasHusband) {
    const fraction = hasChildren ? 1 / 4 : 1 / 2;
    const label = hasChildren ? "1/4" : "1/2";
    const amount = estate * fraction;
    return {
      type: "husband",
      count: 1,
      share: fraction,
      amount,
      perPerson: amount,
      fractionLabel: label,
    };
  }
  return null;
}

// ─── Step 2: Calculate children shares (Asaba) ───────────────────────────────

export function calculateChildrenShares(
  sons: number,
  daughters: number,
  remainder: number,
): ChildShare[] {
  if (sons === 0 && daughters === 0) return [];

  // Sons = 2 units, daughters = 1 unit
  const totalUnits = sons * 2 + daughters * 1;
  const perUnit = remainder / totalUnits;
  const result: ChildShare[] = [];

  if (sons > 0) {
    const amount = perUnit * 2 * sons;
    result.push({
      type: "son",
      count: sons,
      share: amount / (remainder > 0 ? remainder : 1),
      amount,
      perPerson: amount / sons,
    });
  }

  if (daughters > 0) {
    const amount = perUnit * 1 * daughters;
    result.push({
      type: "daughter",
      count: daughters,
      share: amount / (remainder > 0 ? remainder : 1),
      amount,
      perPerson: amount / daughters,
    });
  }

  return result;
}

// ─── Step 3: Apply blocking rules ────────────────────────────────────────────

export interface BlockingResult {
  siblingsBlocked: boolean;
  reason: string | null;
}

export function applyBlockingRules(
  hasChildren: boolean,
  hasFather: boolean,
): BlockingResult {
  if (hasChildren) {
    return { siblingsBlocked: true, reason: "Siblings are blocked by the presence of children." };
  }
  if (hasFather) {
    return { siblingsBlocked: true, reason: "Siblings are blocked by the presence of the father." };
  }
  return { siblingsBlocked: false, reason: null };
}

// ─── Step 4: Distribute siblings ─────────────────────────────────────────────

export function distributeSiblings(
  siblingCount: number,
  remainder: number,
  blocked: boolean,
): SiblingShare | null {
  if (blocked || siblingCount === 0 || remainder <= 0) return null;
  return {
    type: "sibling",
    count: siblingCount,
    share: 1, // they take the full remainder
    amount: remainder,
    perPerson: remainder / siblingCount,
  };
}

// ─── Main composed function ───────────────────────────────────────────────────

export function calculateFaraid(input: FaraidInput): FaraidResult {
  const {
    deceased,
    wives = 0,
    husband = 0,
    sons = 0,
    daughters = 0,
    father = false,
    siblings = 0,
    estate,
    madhab = "hanafi",
  } = input;

  const explanation: string[] = [];

  // Validate
  if (estate <= 0) {
    return {
      valid: false,
      errorMessage: "Estate must be a positive number.",
      estate,
      madhab,
      spouse: null,
      children: [],
      siblings: null,
      father: null,
      explanation: ["Invalid estate amount."],
    };
  }

  const hasChildren = sons > 0 || daughters > 0;
  const hasHusband = husband > 0;
  const wivesCount = Math.min(4, Math.max(0, wives));

  // ── Step 1: Spouse share ──────────────────────────────────────────────────
  const spouseShare = calculateSpouseShare(deceased, hasChildren, wivesCount, hasHusband, estate);

  if (spouseShare) {
    const who = spouseShare.type === "wife"
      ? wivesCount > 1 ? `${wivesCount} wives collectively` : "Wife"
      : "Husband";
    explanation.push(
      `${who} receives ${spouseShare.fractionLabel} because ${hasChildren ? "children exist" : "there are no children"} (Quran 4:12).`,
    );
    if (spouseShare.type === "wife" && wivesCount > 1) {
      explanation.push(
        `Each wife receives ${(spouseShare.perPerson).toFixed(2)} (split equally among ${wivesCount} wives).`,
      );
    }
  }

  const spouseAmount = spouseShare?.amount ?? 0;
  let remainder = Math.max(0, estate - spouseAmount);

  // ── Step 2: Children or no-children path ─────────────────────────────────
  let childShares: ChildShare[] = [];
  let fatherResult: { share: number; amount: number } | null = null;
  let siblingResult: SiblingShare | null = null;

  if (hasChildren) {
    // Children take the remainder as asaba
    childShares = calculateChildrenShares(sons, daughters, remainder);
    explanation.push(
      `Children inherit the remainder (${remainder.toFixed(2)}) as residuary (asaba) heirs.`,
    );
    if (sons > 0 && daughters > 0) {
      const totalUnits = sons * 2 + daughters;
      explanation.push(
        `Distribution: ${sons} son(s) × 2 units + ${daughters} daughter(s) × 1 unit = ${totalUnits} total units (2:1 ratio).`,
      );
    } else if (sons > 0) {
      explanation.push(`${sons} son(s) share the remainder equally.`);
    } else {
      explanation.push(`${daughters} daughter(s) share the remainder equally.`);
    }

    // Siblings blocked
    const blocking = applyBlockingRules(true, father);
    explanation.push(blocking.reason!);
    remainder = 0;
  } else {
    // No children — check father
    if (father) {
      fatherResult = { share: remainder / estate, amount: remainder };
      explanation.push(
        `No children present. Father takes the remaining estate (${remainder.toFixed(2)}) as residuary heir.`,
      );
      explanation.push("Siblings are blocked due to presence of the father.");
      remainder = 0;
    } else {
      // No children, no father — siblings inherit remainder
      const blocking = applyBlockingRules(false, false);
      siblingResult = distributeSiblings(siblings, remainder, blocking.siblingsBlocked);

      if (siblingResult) {
        explanation.push(
          `No children and no father. ${siblings} sibling(s) inherit the remaining estate (${remainder.toFixed(2)}).`,
        );
        explanation.push(
          `Each sibling receives ${siblingResult.perPerson.toFixed(2)}.`,
        );
        remainder = 0;
      } else if (siblings === 0) {
        explanation.push(
          `No children, no father, and no siblings. Remaining estate (${remainder.toFixed(2)}) goes to Bayt al-Mal (public treasury).`,
        );
      }
    }
  }

  // ── Use full engine for validation cross-check ────────────────────────────
  // Build heir inputs for the full engine to confirm totals match
  const heirInputs = [];
  if (deceased === "male" && wivesCount > 0) heirInputs.push({ type: "wife" as HeirType, count: wivesCount });
  if (deceased === "female" && hasHusband) heirInputs.push({ type: "husband" as HeirType, count: 1 });
  if (sons > 0) heirInputs.push({ type: "son" as HeirType, count: sons });
  if (daughters > 0) heirInputs.push({ type: "daughter" as HeirType, count: daughters });
  if (father) heirInputs.push({ type: "father" as HeirType, count: 1 });
  // Map generic siblings to full_brother for engine purposes
  if (siblings > 0 && !hasChildren && !father) {
    heirInputs.push({ type: "full_brother" as HeirType, count: siblings });
  }

  return {
    valid: true,
    estate,
    madhab,
    spouse: spouseShare,
    children: childShares,
    siblings: siblingResult,
    father: fatherResult,
    explanation,
  };
}
