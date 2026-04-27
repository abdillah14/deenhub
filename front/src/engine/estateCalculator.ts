// ─── Estate Calculator ────────────────────────────────────────────────────────
// Main orchestration engine: ties together estate purification, fara'id,
// hijb, asaba, awl, and radd into a single MirathiResult.

import type {
  EstateInput,
  HeirInput,
  HeirResult,
  HeirType,
  MirathiResult,
  ShareFraction,
} from "./inheritanceTypes";
import { computeFaraidShares } from "./faraidEngine";
import { computeHijb } from "./hijbRules";
import { computeAsabaDistribution } from "./asabaEngine";
import { computeAwl, computeRadd, getMadhabDisplayName } from "./madhhabRules";

// ─── Utility: GCD & LCM ───────────────────────────────────────────────────────
function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

function lcm(a: number, b: number): number {
  return (a / gcd(a, b)) * b;
}

// ─── Heir Labels ──────────────────────────────────────────────────────────────
function heirLabel(type: HeirType, count: number): string {
  const labels: Record<HeirType, string> = {
    husband: "Husband",
    wife: count === 1 ? "Wife" : `Wives (${count})`,
    son: count === 1 ? "Son" : `Sons (${count})`,
    daughter: count === 1 ? "Daughter" : `Daughters (${count})`,
    father: "Father",
    mother: "Mother",
    grandfather: "Grandfather (paternal)",
    grandmother_paternal: "Grandmother (paternal)",
    grandmother_maternal: "Grandmother (maternal)",
    full_brother: count === 1 ? "Full Brother" : `Full Brothers (${count})`,
    full_sister: count === 1 ? "Full Sister" : `Full Sisters (${count})`,
    paternal_half_brother:
      count === 1 ? "Paternal Half-Brother" : `Paternal Half-Brothers (${count})`,
    paternal_half_sister:
      count === 1 ? "Paternal Half-Sister" : `Paternal Half-Sisters (${count})`,
    maternal_half_brother:
      count === 1 ? "Maternal Half-Brother" : `Maternal Half-Brothers (${count})`,
    maternal_half_sister:
      count === 1 ? "Maternal Half-Sister" : `Maternal Half-Sisters (${count})`,
  };
  return labels[type] ?? type;
}

function fractionLabel(num: number, den: number): ShareFraction {
  if (num === 0) return "none";
  const simplified = `${num}/${den}`;
  const validFractions: ShareFraction[] = [
    "1/2", "1/4", "1/8", "1/3", "2/3", "1/6", "residue", "blocked", "none",
  ];
  return validFractions.includes(simplified as ShareFraction)
    ? (simplified as ShareFraction)
    : "residue";
}

// ─── Main Calculator ──────────────────────────────────────────────────────────
export function calculateMirathi(input: EstateInput): MirathiResult {
  const { madhab, heirs: heirInputs } = input;
  const steps = [];
  let stepNum = 1;

  // ── Step 1: Estate Purification ────────────────────────────────────────────
  const grossEstate = Math.max(0, input.totalEstate);
  const debts = Math.max(0, input.debts);
  const funeralCosts = Math.max(0, input.funeralCosts);
  const afterDebts = Math.max(0, grossEstate - debts - funeralCosts);

  // Wasiyyah capped at 1/3 of net estate after debts/funeral
  const wasiyyahRequested = Math.max(0, input.wasiyyah);
  const wasiyyahMax = afterDebts / 3;
  const wasiyyahApplied = Math.min(wasiyyahRequested, wasiyyahMax);
  const wasiyyahCapped = wasiyyahRequested > wasiyyahMax;
  const netEstate = Math.max(0, afterDebts - wasiyyahApplied);

  steps.push({
    step: stepNum++,
    title: "Estate Purification",
    description: `Gross estate: ${grossEstate.toFixed(2)}. Debts: ${debts.toFixed(2)}. Funeral costs: ${funeralCosts.toFixed(2)}. Wasiyyah (will): ${wasiyyahApplied.toFixed(2)}${wasiyyahCapped ? " (capped at 1/3)" : ""}. Net distributable estate: ${netEstate.toFixed(2)}.`,
    amount: netEstate,
  });

  if (netEstate <= 0) {
    return {
      valid: false,
      errorKey: "invalidEstate",
      madhab,
      grossEstate,
      debts,
      funeralCosts,
      wasiyyahApplied,
      wasiyyahCapped,
      netEstate: 0,
      heirs: [],
      totalDistributed: 0,
      undistributed: 0,
      awlApplied: false,
      raddApplied: false,
      steps,
    };
  }

  // ── Step 2: Build heir map ─────────────────────────────────────────────────
  const heirMap = new Map<HeirType, number>();
  for (const h of heirInputs) {
    if (h.count > 0) heirMap.set(h.type, h.count);
  }

  if (heirMap.size === 0) {
    return {
      valid: false,
      errorKey: "noHeirs",
      madhab,
      grossEstate,
      debts,
      funeralCosts,
      wasiyyahApplied,
      wasiyyahCapped,
      netEstate,
      heirs: [],
      totalDistributed: 0,
      undistributed: netEstate,
      awlApplied: false,
      raddApplied: false,
      steps,
    };
  }

  // ── Step 3: Apply Hijb (Blocking) ──────────────────────────────────────────
  const presentHeirs = new Set<HeirType>(heirMap.keys());
  const hijbResults = computeHijb(presentHeirs, madhab);
  const blockedSet = new Set<HeirType>(hijbResults.map((h) => h.blocked));

  // Remove blocked heirs from active map
  const activeHeirMap = new Map<HeirType, number>();
  for (const [type, count] of heirMap.entries()) {
    if (!blockedSet.has(type)) {
      activeHeirMap.set(type, count);
    }
  }

  if (hijbResults.length > 0) {
    steps.push({
      step: stepNum++,
      title: "Blocking Rules (Hijb)",
      description: `Applied blocking rules (${getMadhabDisplayName(madhab)} madhhab): ${hijbResults.map((h) => `${heirLabel(h.blocked, 1)} — ${h.reason}`).join(" | ")}`,
    });
  }

  // ── Step 4: Compute Fara'id (Fixed Shares) ─────────────────────────────────
  const faraidShares = computeFaraidShares(activeHeirMap, madhab);

  // Separate fixed and asaba shares
  const fixedShares = faraidShares.filter((s) => s.isFixed);
  const asabaShares = faraidShares.filter((s) => !s.isFixed);

  // Find common denominator for fixed shares
  let commonDenominator = 1;
  for (const s of fixedShares) {
    commonDenominator = lcm(commonDenominator, s.denominator);
  }

  // Convert all fixed shares to common denominator
  // Handle maternal half-siblings sharing 1/3 or 1/6 collectively
  const maternalHalfSiblingCount =
    (activeHeirMap.get("maternal_half_brother") ?? 0) +
    (activeHeirMap.get("maternal_half_sister") ?? 0);

  // Deduplicate maternal half-sibling shares (they share one pool)
  const deduplicatedFixed: typeof fixedShares = [];
  let maternalAdded = false;
  for (const s of fixedShares) {
    if (
      (s.heir === "maternal_half_brother" || s.heir === "maternal_half_sister") &&
      maternalHalfSiblingCount > 1
    ) {
      if (!maternalAdded) {
        // Add only once — they share the pool
        deduplicatedFixed.push(s);
        maternalAdded = true;
      }
    } else {
      deduplicatedFixed.push(s);
    }
  }

  // Sum numerators over common denominator
  let numeratorSum = 0;
  for (const s of deduplicatedFixed) {
    numeratorSum += s.numerator * (commonDenominator / s.denominator);
  }

  steps.push({
    step: stepNum++,
    title: "Fixed Shares (Fara'id)",
    description: `Computed fixed Quranic shares: ${deduplicatedFixed.map((s) => `${heirLabel(s.heir, s.count)}: ${s.numerator}/${s.denominator}`).join(", ")}. Common denominator: ${commonDenominator}. Sum of numerators: ${numeratorSum}/${commonDenominator}.`,
  });

  // ── Step 5: Awl (Proportional Reduction) ──────────────────────────────────
  const awlResult = computeAwl(numeratorSum, commonDenominator, madhab);
  const effectiveDenominator = awlResult.adjustedDenominator;

  if (awlResult.applied) {
    steps.push({
      step: stepNum++,
      title: "Awl (Proportional Reduction)",
      description: awlResult.explanation,
    });
  }

  // ── Step 6: Distribute Fixed Shares ───────────────────────────────────────
  let remainingEstate = netEstate;
  const heirResults: HeirResult[] = [];

  // Add blocked heirs first (with 0 share)
  for (const [type, count] of heirMap.entries()) {
    if (blockedSet.has(type)) {
      const hijbInfo = hijbResults.find((h) => h.blocked === type);
      heirResults.push({
        type,
        count,
        label: heirLabel(type, count),
        shareFraction: "blocked",
        shareNumerator: 0,
        shareDenominator: effectiveDenominator,
        totalAmount: 0,
        perPersonAmount: 0,
        percentage: 0,
        isBlocked: true,
        blockingReason: hijbInfo?.reason,
        isAsaba: false,
        explanation: [hijbInfo?.reason ?? "Blocked by closer heir."],
      });
    }
  }

  // Distribute fixed shares
  for (const s of fixedShares) {
    const heirNumerator = s.numerator * (commonDenominator / s.denominator);
    const adjustedNumerator = awlResult.applied ? heirNumerator : heirNumerator;
    const shareOfEstate = adjustedNumerator / effectiveDenominator;
    const totalAmount = netEstate * shareOfEstate;

    // Handle collective shares (wives, maternal half-siblings)
    let perPersonAmount = totalAmount;
    const count = activeHeirMap.get(s.heir) ?? s.count;

    if (s.heir === "wife") {
      perPersonAmount = totalAmount / count;
    } else if (
      s.heir === "maternal_half_brother" ||
      s.heir === "maternal_half_sister"
    ) {
      perPersonAmount = totalAmount / maternalHalfSiblingCount;
    } else if (s.heir === "daughter" && !activeHeirMap.has("son")) {
      perPersonAmount = totalAmount / count;
    } else if (s.heir === "full_sister" && !activeHeirMap.has("full_brother")) {
      perPersonAmount = totalAmount / count;
    } else if (
      s.heir === "paternal_half_sister" &&
      !activeHeirMap.has("paternal_half_brother")
    ) {
      perPersonAmount = totalAmount / count;
    } else if (s.heir === "grandmother_paternal" || s.heir === "grandmother_maternal") {
      const totalGrandmothers =
        (activeHeirMap.get("grandmother_paternal") ?? 0) +
        (activeHeirMap.get("grandmother_maternal") ?? 0);
      perPersonAmount = totalAmount / totalGrandmothers;
    }

    remainingEstate -= totalAmount;

    const explanationLines: string[] = [s.explanation];
    if (awlResult.applied) {
      explanationLines.push(
        `After Awl: share reduced from ${heirNumerator}/${commonDenominator} to ${heirNumerator}/${effectiveDenominator}.`,
      );
    }

    heirResults.push({
      type: s.heir,
      count,
      label: heirLabel(s.heir, count),
      shareFraction: fractionLabel(s.numerator, s.denominator),
      shareNumerator: heirNumerator,
      shareDenominator: effectiveDenominator,
      totalAmount,
      perPersonAmount,
      percentage: shareOfEstate * 100,
      isBlocked: false,
      isAsaba: false,
      explanation: explanationLines,
    });
  }

  remainingEstate = Math.max(0, remainingEstate);

  // ── Step 7: Asaba (Residuary) Distribution ─────────────────────────────────
  let raddApplied = false;
  let raddResult = null;

  if (asabaShares.length > 0 && remainingEstate > 0) {
    const asabaDistributions = computeAsabaDistribution(asabaShares, madhab);

    steps.push({
      step: stepNum++,
      title: "Residuary Distribution (Asaba)",
      description: `Remaining estate after fixed shares: ${remainingEstate.toFixed(2)}. Distributed among asaba heirs: ${asabaShares.map((s) => heirLabel(s.heir, s.count)).join(", ")}.`,
      amount: remainingEstate,
    });

    for (const dist of asabaDistributions) {
      const shareOfResidue = dist.units / dist.totalUnits;
      const totalAmount = remainingEstate * shareOfResidue;
      const count = activeHeirMap.get(dist.heir) ?? dist.count;
      const perPersonAmount = totalAmount / count;

      heirResults.push({
        type: dist.heir,
        count,
        label: heirLabel(dist.heir, count),
        shareFraction: "residue",
        shareNumerator: dist.units,
        shareDenominator: dist.totalUnits,
        totalAmount,
        perPersonAmount,
        percentage: (totalAmount / netEstate) * 100,
        isBlocked: false,
        isAsaba: true,
        explanation: [dist.explanation],
      });
    }

    remainingEstate = 0;
  } else if (asabaShares.length === 0 && remainingEstate > 0) {
    // No asaba — check Radd
    const fixedShareHeirTypes = fixedShares.map((s) => s.heir);
    raddResult = computeRadd(remainingEstate, fixedShareHeirTypes, madhab);

    if (raddResult.applied) {
      raddApplied = true;
      steps.push({
        step: stepNum++,
        title: "Radd (Return of Surplus)",
        description: raddResult.explanation,
        amount: remainingEstate,
      });

      // Distribute radd proportionally among eligible heirs
      const raddEligible = heirResults.filter(
        (h) =>
          !h.isBlocked &&
          raddResult!.raddHeirs.includes(h.type) &&
          h.totalAmount > 0,
      );

      const totalRaddShares = raddEligible.reduce(
        (sum, h) => sum + h.shareNumerator,
        0,
      );

      for (const heir of raddEligible) {
        const raddShare =
          totalRaddShares > 0
            ? (heir.shareNumerator / totalRaddShares) * remainingEstate
            : remainingEstate / raddEligible.length;

        heir.totalAmount += raddShare;
        heir.perPersonAmount = heir.totalAmount / heir.count;
        heir.percentage = (heir.totalAmount / netEstate) * 100;
        heir.explanation.push(
          `Radd applied: additional ${raddShare.toFixed(2)} returned proportionally.`,
        );
      }

      remainingEstate = 0;
    } else {
      steps.push({
        step: stepNum++,
        title: "Surplus Estate",
        description: raddResult.explanation,
        amount: remainingEstate,
      });
    }
  }

  // ── Step 8: Final Summary ──────────────────────────────────────────────────
  const activeResults = heirResults.filter((h) => !h.isBlocked);
  const totalDistributed = activeResults.reduce((s, h) => s + h.totalAmount, 0);

  steps.push({
    step: stepNum++,
    title: "Distribution Complete",
    description: `Total distributed: ${totalDistributed.toFixed(2)} of ${netEstate.toFixed(2)} net estate. Madhhab: ${getMadhabDisplayName(madhab)}.`,
    amount: totalDistributed,
  });

  return {
    valid: true,
    madhab,
    grossEstate,
    debts,
    funeralCosts,
    wasiyyahApplied,
    wasiyyahCapped,
    netEstate,
    heirs: heirResults,
    totalDistributed,
    undistributed: Math.max(0, remainingEstate),
    awlApplied: awlResult.applied,
    raddApplied,
    awlDenominator: awlResult.applied ? awlResult.originalDenominator : undefined,
    awlNumeratorSum: awlResult.applied ? awlResult.numeratorSum : undefined,
    steps,
  };
}
