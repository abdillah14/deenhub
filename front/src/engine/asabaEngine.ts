// ─── Asaba (Residuary) Engine ─────────────────────────────────────────────────
// Distributes the residual estate among asaba (residuary) heirs.
// Handles the 2:1 male:female ratio for sons/daughters and brothers/sisters.

import type { HeirType, Madhab } from "./inheritanceTypes";
import type { FaraidShare } from "./faraidEngine";

export interface AsabaDistribution {
  heir: HeirType;
  count: number;
  units: number; // total units for this heir type (son=2 per person, daughter=1 per person)
  totalUnits: number; // grand total units across all asaba
  numerator: number; // share of residue as fraction
  denominator: number;
  explanation: string;
}

/**
 * Distributes the residual estate among asaba heirs.
 * Sons get 2 units, daughters get 1 unit (2:1 ratio).
 * Full brothers get 2 units, full sisters get 1 unit (when asaba together).
 */
export function computeAsabaDistribution(
  asabaHeirs: FaraidShare[],
  _madhab: Madhab,
): AsabaDistribution[] {
  if (asabaHeirs.length === 0) return [];

  const distributions: AsabaDistribution[] = [];

  // Determine units per heir type
  const unitMap: Partial<Record<HeirType, number>> = {
    son: 2,
    daughter: 1,
    father: 2, // father as asaba gets full residue (no female counterpart)
    grandfather: 2,
    full_brother: 2,
    full_sister: 1,
    paternal_half_brother: 2,
    paternal_half_sister: 1,
  };

  let totalUnits = 0;

  // Calculate total units
  for (const heir of asabaHeirs) {
    const unitsPerPerson = unitMap[heir.heir] ?? 2;
    const heirUnits = heir.count * unitsPerPerson;
    totalUnits += heirUnits;
  }

  if (totalUnits === 0) return [];

  // Build distributions
  for (const heir of asabaHeirs) {
    const unitsPerPerson = unitMap[heir.heir] ?? 2;
    const heirUnits = heir.count * unitsPerPerson;

    let explanation = "";
    if (heir.heir === "son" || heir.heir === "daughter") {
      explanation =
        heir.heir === "son"
          ? `Son(s) receive 2 units each (2:1 ratio). ${heir.count} son(s) × 2 = ${heirUnits} units out of ${totalUnits} total.`
          : `Daughter(s) receive 1 unit each (2:1 ratio). ${heir.count} daughter(s) × 1 = ${heirUnits} units out of ${totalUnits} total.`;
    } else if (heir.heir === "father" || heir.heir === "grandfather") {
      explanation = `${heir.heir === "father" ? "Father" : "Grandfather"} takes the full residue as asaba (no female counterpart).`;
    } else if (heir.heir === "full_brother" || heir.heir === "full_sister") {
      explanation =
        heir.heir === "full_brother"
          ? `Full brother(s) receive 2 units each. ${heir.count} × 2 = ${heirUnits} units out of ${totalUnits} total.`
          : `Full sister(s) receive 1 unit each (asaba with brother). ${heir.count} × 1 = ${heirUnits} units out of ${totalUnits} total.`;
    } else {
      explanation = `${heir.heir} receives ${heirUnits} units out of ${totalUnits} total residue units.`;
    }

    distributions.push({
      heir: heir.heir,
      count: heir.count,
      units: heirUnits,
      totalUnits,
      numerator: heirUnits,
      denominator: totalUnits,
      explanation,
    });
  }

  return distributions;
}
