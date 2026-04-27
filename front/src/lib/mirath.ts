/** Educational simplified mirāth: spouse + children + siblings remainder (not full fiqh). */

export type MirathFatherResult = {
  case: "father";
  estate: number;
  wives: number;
  sons: number;
  daughters: number;
  hasChildren: boolean;
  /** Combined share for all wives */
  wivesTotalShare: number;
  perWife: number;
  /** Which Qurʾānic fraction applies to the wives’ pool */
  wifePoolFraction: "1/8" | "1/4" | "none";
  toChildren: number;
  toSiblings: number;
  perSon: number;
  perDaughter: number;
  /** Total “units” among children (son = 2, daughter = 1) */
  childUnits: number;
};

export type MirathMotherResult = {
  case: "mother";
  estate: number;
  sons: number;
  daughters: number;
  hasChildren: boolean;
  husbandShare: number;
  husbandFraction: "1/4" | "1/2";
  toChildren: number;
  toSiblings: number;
  perSon: number;
  perDaughter: number;
  childUnits: number;
};

export type MirathComputed = MirathFatherResult | MirathMotherResult;

export type MirathCalcResult =
  | { valid: false; message: "invalidEstate" | "noHeirs" }
  | { valid: true; data: MirathComputed };

function splitAmongChildren(remainder: number, sons: number, daughters: number) {
  const s = Math.max(0, Math.floor(sons));
  const d = Math.max(0, Math.floor(daughters));
  const units = s * 2 + d;
  if (units <= 0) {
    return { perSon: 0, perDaughter: 0, childUnits: 0, toChildren: 0 };
  }
  const perUnit = remainder / units;
  return {
    perSon: perUnit * 2,
    perDaughter: perUnit,
    childUnits: units,
    toChildren: remainder,
  };
}

/** Husband/father died: wives (0–4), sons, daughters. */
export function calculateFatherDeceased(
  estate: number,
  wives: number,
  sons: number,
  daughters: number,
): MirathCalcResult {
  const E = Math.max(0, estate);
  if (E <= 0) {
    return { valid: false, message: "invalidEstate" };
  }

  const w = Math.min(4, Math.max(0, Math.floor(wives)));
  const s = Math.max(0, Math.floor(sons));
  const d = Math.max(0, Math.floor(daughters));
  const hasChildren = s + d > 0;

  if (w === 0 && !hasChildren) {
    return { valid: false, message: "noHeirs" };
  }

  let wivesTotalShare = 0;
  let wifePoolFraction: "1/8" | "1/4" | "none" = "none";

  if (w > 0) {
    if (hasChildren) {
      wivesTotalShare = E / 8;
      wifePoolFraction = "1/8";
    } else {
      wivesTotalShare = E / 4;
      wifePoolFraction = "1/4";
    }
  }

  const perWife = w > 0 ? wivesTotalShare / w : 0;
  const afterWives = Math.max(0, E - wivesTotalShare);

  if (hasChildren) {
    const { perSon, perDaughter, childUnits, toChildren } = splitAmongChildren(afterWives, s, d);
    return {
      valid: true,
      data: {
        case: "father",
        estate: E,
        wives: w,
        sons: s,
        daughters: d,
        hasChildren: true,
        wivesTotalShare,
        perWife,
        wifePoolFraction,
        toChildren,
        toSiblings: 0,
        perSon,
        perDaughter,
        childUnits,
      },
    };
  }

  // No children: wives get their fixed pool; remainder to siblings (educational placeholder)
  return {
    valid: true,
    data: {
      case: "father",
      estate: E,
      wives: w,
      sons: 0,
      daughters: 0,
      hasChildren: false,
      wivesTotalShare,
      perWife,
      wifePoolFraction,
      toChildren: 0,
      toSiblings: afterWives,
      perSon: 0,
      perDaughter: 0,
      childUnits: 0,
    },
  };
}

/** Wife/mother died: husband, sons, daughters. */
export function calculateMotherDeceased(estate: number, sons: number, daughters: number): MirathCalcResult {
  const E = Math.max(0, estate);
  if (E <= 0) {
    return { valid: false, message: "invalidEstate" };
  }

  const s = Math.max(0, Math.floor(sons));
  const d = Math.max(0, Math.floor(daughters));
  const hasChildren = s + d > 0;

  if (!hasChildren) {
    const husbandShare = E / 2;
    const toSiblings = E - husbandShare;
    return {
      valid: true,
      data: {
        case: "mother",
        estate: E,
        sons: 0,
        daughters: 0,
        hasChildren: false,
        husbandShare,
        husbandFraction: "1/2",
        toChildren: 0,
        toSiblings,
        perSon: 0,
        perDaughter: 0,
        childUnits: 0,
      },
    };
  }

  const husbandShare = E / 4;
  const afterHusband = Math.max(0, E - husbandShare);
  const { perSon, perDaughter, childUnits, toChildren } = splitAmongChildren(afterHusband, s, d);

  return {
    valid: true,
    data: {
      case: "mother",
      estate: E,
      sons: s,
      daughters: d,
      hasChildren: true,
      husbandShare,
      husbandFraction: "1/4",
      toChildren,
      toSiblings: 0,
      perSon,
      perDaughter,
      childUnits,
    },
  };
}

/** @deprecated Use calculateFatherDeceased / calculateMotherDeceased */
export function calculateMirath(input: {
  estate: number;
  sons: number;
  daughters: number;
  hasSpouse: boolean;
}) {
  const E = Math.max(0, input.estate);
  const sons = Math.max(0, Math.floor(input.sons));
  const daughters = Math.max(0, Math.floor(input.daughters));
  const hasSpouse = input.hasSpouse;

  if (E <= 0) {
    return { spouse: 0, toChildren: 0, perSon: 0, perDaughter: 0, valid: false as const, message: "invalidEstate" as const };
  }

  if (!hasSpouse && sons === 0 && daughters === 0) {
    return { spouse: 0, toChildren: 0, perSon: 0, perDaughter: 0, valid: false as const, message: "noHeirs" as const };
  }

  if (hasSpouse && sons === 0 && daughters === 0) {
    return { spouse: E, toChildren: 0, perSon: 0, perDaughter: 0, valid: true as const };
  }

  let spouseShare = 0;
  let remainder = E;

  if (hasSpouse) {
    if (sons + daughters > 0) {
      spouseShare = E / 8;
    } else {
      spouseShare = E / 4;
    }
    remainder = Math.max(0, E - spouseShare);
  }

  if (sons === 0 && daughters === 0) {
    return { spouse: spouseShare, toChildren: 0, perSon: 0, perDaughter: 0, valid: true as const };
  }

  if (sons === 0 && daughters > 0) {
    const each = remainder / daughters;
    return {
      spouse: spouseShare,
      toChildren: remainder,
      perSon: 0,
      perDaughter: each,
      valid: true as const,
    };
  }

  const units = sons * 2 + daughters;
  const perUnit = remainder / units;
  return {
    spouse: spouseShare,
    toChildren: remainder,
    perSon: perUnit * 2,
    perDaughter: perUnit,
    valid: true as const,
  };
}
