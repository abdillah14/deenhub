// ─── Fara'id Engine ───────────────────────────────────────────────────────────
// Computes fixed Quranic shares (Fara'id) for each heir type.
// Returns rational fractions (numerator/denominator) before awl/radd.

import type { HeirType, Madhab } from "./inheritanceTypes";

export interface FaraidShare {
  heir: HeirType;
  count: number;
  numerator: number;
  denominator: number;
  isFixed: boolean; // true if this is a fixed share, false if residuary
  explanation: string;
}

/**
 * Computes fixed shares (Fara'id) for all heirs.
 * Returns an array of shares with rational fractions.
 * Residuary heirs (asaba) are marked with isFixed=false.
 */
export function computeFaraidShares(
  heirs: Map<HeirType, number>,
  madhab: Madhab,
): FaraidShare[] {
  const shares: FaraidShare[] = [];

  const get = (h: HeirType) => heirs.get(h) ?? 0;
  const has = (h: HeirType) => get(h) > 0;

  const hasSon = has("son");
  const hasDaughter = has("daughter");
  const hasChildren = hasSon || hasDaughter;
  const hasFather = has("father");
  const hasMother = has("mother");
  const hasGrandfather = has("grandfather");

  // ── Husband ────────────────────────────────────────────────────────────────
  if (has("husband")) {
    if (hasChildren) {
      shares.push({
        heir: "husband",
        count: 1,
        numerator: 1,
        denominator: 4,
        isFixed: true,
        explanation: "Husband receives 1/4 when there are children (Quran 4:12).",
      });
    } else {
      shares.push({
        heir: "husband",
        count: 1,
        numerator: 1,
        denominator: 2,
        isFixed: true,
        explanation: "Husband receives 1/2 when there are no children (Quran 4:12).",
      });
    }
  }

  // ── Wife/Wives ─────────────────────────────────────────────────────────────
  if (has("wife")) {
    const wiveCount = get("wife");
    if (hasChildren) {
      shares.push({
        heir: "wife",
        count: wiveCount,
        numerator: 1,
        denominator: 8,
        isFixed: true,
        explanation: `Wife/wives collectively receive 1/8 when there are children (Quran 4:12). Split equally among ${wiveCount} wife/wives.`,
      });
    } else {
      shares.push({
        heir: "wife",
        count: wiveCount,
        numerator: 1,
        denominator: 4,
        isFixed: true,
        explanation: `Wife/wives collectively receive 1/4 when there are no children (Quran 4:12). Split equally among ${wiveCount} wife/wives.`,
      });
    }
  }

  // ── Father ─────────────────────────────────────────────────────────────────
  if (hasFather) {
    if (hasChildren) {
      // Father gets 1/6 when there are children (Quran 4:11)
      shares.push({
        heir: "father",
        count: 1,
        numerator: 1,
        denominator: 6,
        isFixed: true,
        explanation: "Father receives 1/6 when there are children (Quran 4:11).",
      });
    } else {
      // Father is residuary (asaba) when no children
      shares.push({
        heir: "father",
        count: 1,
        numerator: 0,
        denominator: 1,
        isFixed: false,
        explanation: "Father is residuary (asaba) when there are no children.",
      });
    }
  }

  // ── Mother ─────────────────────────────────────────────────────────────────
  if (hasMother) {
    const hasSiblings =
      has("full_brother") ||
      has("full_sister") ||
      has("paternal_half_brother") ||
      has("paternal_half_sister") ||
      has("maternal_half_brother") ||
      has("maternal_half_sister");

    if (hasChildren || hasSiblings) {
      // Mother gets 1/6 when there are children or siblings (Quran 4:11)
      shares.push({
        heir: "mother",
        count: 1,
        numerator: 1,
        denominator: 6,
        isFixed: true,
        explanation: "Mother receives 1/6 when there are children or siblings (Quran 4:11).",
      });
    } else {
      // Mother gets 1/3 when no children and no siblings (Quran 4:11)
      shares.push({
        heir: "mother",
        count: 1,
        numerator: 1,
        denominator: 3,
        isFixed: true,
        explanation: "Mother receives 1/3 when there are no children or siblings (Quran 4:11).",
      });
    }
  }

  // ── Grandfather (paternal) ─────────────────────────────────────────────────
  // Grandfather acts like father when father is absent
  if (hasGrandfather && !hasFather) {
    if (hasChildren) {
      shares.push({
        heir: "grandfather",
        count: 1,
        numerator: 1,
        denominator: 6,
        isFixed: true,
        explanation: "Grandfather receives 1/6 when there are children (acts as father).",
      });
    } else {
      shares.push({
        heir: "grandfather",
        count: 1,
        numerator: 0,
        denominator: 1,
        isFixed: false,
        explanation: "Grandfather is residuary (asaba) when no children (acts as father).",
      });
    }
  }

  // ── Daughters ──────────────────────────────────────────────────────────────
  if (hasDaughter && !hasSon) {
    const daughterCount = get("daughter");
    if (daughterCount === 1) {
      // One daughter alone: 1/2 (Quran 4:11)
      shares.push({
        heir: "daughter",
        count: 1,
        numerator: 1,
        denominator: 2,
        isFixed: true,
        explanation: "One daughter receives 1/2 when there is no son (Quran 4:11).",
      });
    } else {
      // Two or more daughters: 2/3 collectively (Quran 4:11)
      shares.push({
        heir: "daughter",
        count: daughterCount,
        numerator: 2,
        denominator: 3,
        isFixed: true,
        explanation: `${daughterCount} daughters collectively receive 2/3 when there is no son (Quran 4:11).`,
      });
    }
  } else if (hasDaughter && hasSon) {
    // Daughters with sons: residuary (asaba ma'a ghayriha) — 2:1 ratio
    shares.push({
      heir: "daughter",
      count: get("daughter"),
      numerator: 0,
      denominator: 1,
      isFixed: false,
      explanation: "Daughters with sons are residuary (asaba ma'a ghayriha) — 2:1 ratio.",
    });
  }

  // ── Sons ───────────────────────────────────────────────────────────────────
  if (hasSon) {
    shares.push({
      heir: "son",
      count: get("son"),
      numerator: 0,
      denominator: 1,
      isFixed: false,
      explanation: "Sons are residuary (asaba) — receive remainder after fixed shares.",
    });
  }

  // ── Grandmothers ───────────────────────────────────────────────────────────
  // Grandmothers (paternal or maternal) each get 1/6 collectively if no mother/father
  const grandmotherCount =
    get("grandmother_paternal") + get("grandmother_maternal");
  if (grandmotherCount > 0 && !hasMother) {
    shares.push({
      heir: "grandmother_paternal",
      count: get("grandmother_paternal"),
      numerator: 1,
      denominator: 6,
      isFixed: true,
      explanation: `Grandmother(s) collectively receive 1/6, split equally among ${grandmotherCount} grandmother(s).`,
    });
    if (get("grandmother_maternal") > 0) {
      shares.push({
        heir: "grandmother_maternal",
        count: get("grandmother_maternal"),
        numerator: 1,
        denominator: 6,
        isFixed: true,
        explanation: `Grandmother(s) collectively receive 1/6, split equally among ${grandmotherCount} grandmother(s).`,
      });
    }
  }

  // ── Full Sisters ───────────────────────────────────────────────────────────
  // Full sisters: 1/2 for one, 2/3 for two+, or asaba with full brother
  if (has("full_sister") && !hasSon && !hasFather && !hasGrandfather) {
    const fullSisterCount = get("full_sister");
    const fullBrotherCount = get("full_brother");

    if (fullBrotherCount > 0) {
      // Full sisters with full brothers: residuary (2:1 ratio)
      shares.push({
        heir: "full_sister",
        count: fullSisterCount,
        numerator: 0,
        denominator: 1,
        isFixed: false,
        explanation: "Full sisters with full brothers are residuary (asaba) — 2:1 ratio.",
      });
    } else if (fullSisterCount === 1) {
      shares.push({
        heir: "full_sister",
        count: 1,
        numerator: 1,
        denominator: 2,
        isFixed: true,
        explanation: "One full sister receives 1/2 when no son, father, or full brother.",
      });
    } else {
      shares.push({
        heir: "full_sister",
        count: fullSisterCount,
        numerator: 2,
        denominator: 3,
        isFixed: true,
        explanation: `${fullSisterCount} full sisters collectively receive 2/3 when no son, father, or full brother.`,
      });
    }
  }

  // ── Full Brothers ──────────────────────────────────────────────────────────
  if (has("full_brother") && !hasSon && !hasFather && !hasGrandfather) {
    shares.push({
      heir: "full_brother",
      count: get("full_brother"),
      numerator: 0,
      denominator: 1,
      isFixed: false,
      explanation: "Full brothers are residuary (asaba) when no son or father.",
    });
  }

  // ── Paternal Half-Sisters ──────────────────────────────────────────────────
  if (
    has("paternal_half_sister") &&
    !hasSon &&
    !hasFather &&
    !hasGrandfather &&
    !has("full_brother")
  ) {
    const pHalfSisterCount = get("paternal_half_sister");
    const pHalfBrotherCount = get("paternal_half_brother");

    if (pHalfBrotherCount > 0) {
      shares.push({
        heir: "paternal_half_sister",
        count: pHalfSisterCount,
        numerator: 0,
        denominator: 1,
        isFixed: false,
        explanation: "Paternal half-sisters with paternal half-brothers are residuary (2:1).",
      });
    } else if (pHalfSisterCount === 1) {
      shares.push({
        heir: "paternal_half_sister",
        count: 1,
        numerator: 1,
        denominator: 2,
        isFixed: true,
        explanation: "One paternal half-sister receives 1/2 when no son, father, or full brother.",
      });
    } else {
      shares.push({
        heir: "paternal_half_sister",
        count: pHalfSisterCount,
        numerator: 2,
        denominator: 3,
        isFixed: true,
        explanation: `${pHalfSisterCount} paternal half-sisters collectively receive 2/3.`,
      });
    }
  }

  // ── Paternal Half-Brothers ─────────────────────────────────────────────────
  if (
    has("paternal_half_brother") &&
    !hasSon &&
    !hasFather &&
    !hasGrandfather &&
    !has("full_brother")
  ) {
    shares.push({
      heir: "paternal_half_brother",
      count: get("paternal_half_brother"),
      numerator: 0,
      denominator: 1,
      isFixed: false,
      explanation: "Paternal half-brothers are residuary (asaba).",
    });
  }

  // ── Maternal Half-Siblings (Uterine) ───────────────────────────────────────
  // Maternal half-siblings: 1/6 for one, 1/3 for two+ (Quran 4:12)
  const maternalHalfSiblingCount =
    get("maternal_half_brother") + get("maternal_half_sister");
  if (maternalHalfSiblingCount > 0 && !hasChildren && !hasFather && !hasGrandfather) {
    if (maternalHalfSiblingCount === 1) {
      const type = has("maternal_half_brother")
        ? "maternal_half_brother"
        : "maternal_half_sister";
      shares.push({
        heir: type,
        count: 1,
        numerator: 1,
        denominator: 6,
        isFixed: true,
        explanation: "One maternal half-sibling receives 1/6 (Quran 4:12).",
      });
    } else {
      // Two or more: 1/3 collectively, split equally
      if (has("maternal_half_brother")) {
        shares.push({
          heir: "maternal_half_brother",
          count: get("maternal_half_brother"),
          numerator: 1,
          denominator: 3,
          isFixed: true,
          explanation: `Maternal half-siblings collectively receive 1/3, split equally among ${maternalHalfSiblingCount} siblings (Quran 4:12).`,
        });
      }
      if (has("maternal_half_sister")) {
        shares.push({
          heir: "maternal_half_sister",
          count: get("maternal_half_sister"),
          numerator: 1,
          denominator: 3,
          isFixed: true,
          explanation: `Maternal half-siblings collectively receive 1/3, split equally among ${maternalHalfSiblingCount} siblings (Quran 4:12).`,
        });
      }
    }
  }

  return shares;
}
