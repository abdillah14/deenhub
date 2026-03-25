export type MirathInput = {
  estate: number;
  sons: number;
  daughters: number;
  hasSpouse: boolean;
};

export type MirathResult = {
  spouse: number;
  toChildren: number;
  perSon: number;
  perDaughter: number;
  valid: boolean;
  message?: string;
};

export function calculateMirath(input: MirathInput): MirathResult {
  const E = Math.max(0, input.estate);
  const sons = Math.max(0, Math.floor(input.sons));
  const daughters = Math.max(0, Math.floor(input.daughters));
  const { hasSpouse } = input;

  if (E <= 0) {
    return { spouse: 0, toChildren: 0, perSon: 0, perDaughter: 0, valid: false, message: "invalidEstate" };
  }

  if (!hasSpouse && sons === 0 && daughters === 0) {
    return { spouse: 0, toChildren: 0, perSon: 0, perDaughter: 0, valid: false, message: "noHeirs" };
  }

  if (hasSpouse && sons === 0 && daughters === 0) {
    return { spouse: E, toChildren: 0, perSon: 0, perDaughter: 0, valid: true };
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
    return { spouse: spouseShare, toChildren: 0, perSon: 0, perDaughter: 0, valid: true };
  }

  if (sons === 0 && daughters > 0) {
    const each = remainder / daughters;
    return {
      spouse: spouseShare,
      toChildren: remainder,
      perSon: 0,
      perDaughter: each,
      valid: true,
    };
  }

  const units = sons * 2 + daughters;
  const perUnit = remainder / units;
  return {
    spouse: spouseShare,
    toChildren: remainder,
    perSon: perUnit * 2,
    perDaughter: perUnit,
    valid: true,
  };
}
