// ─── Inheritance Types ────────────────────────────────────────────────────────

export type Madhab = "hanafi" | "maliki" | "shafii" | "hanbali";

export type HeirType =
  | "husband"
  | "wife"
  | "son"
  | "daughter"
  | "father"
  | "mother"
  | "grandfather" // paternal grandfather
  | "grandmother_paternal"
  | "grandmother_maternal"
  | "full_brother"
  | "full_sister"
  | "paternal_half_brother"
  | "paternal_half_sister"
  | "maternal_half_brother"
  | "maternal_half_sister";

export type ShareFraction =
  | "1/2"
  | "1/4"
  | "1/8"
  | "1/3"
  | "2/3"
  | "1/6"
  | "residue"
  | "blocked"
  | "none";

export interface HeirInput {
  type: HeirType;
  count: number; // number of heirs of this type (e.g. 3 sons)
}

export interface EstateInput {
  totalEstate: number;
  debts: number;
  funeralCosts: number;
  wasiyyah: number; // will — capped at 1/3 of net
  madhab: Madhab;
  heirs: HeirInput[];
}

export interface HeirResult {
  type: HeirType;
  count: number;
  label: string; // display label e.g. "Sons (3)"
  shareFraction: ShareFraction;
  shareNumerator: number; // rational numerator after awl/radd
  shareDenominator: number; // rational denominator after awl/radd
  totalAmount: number; // monetary amount for all heirs of this type
  perPersonAmount: number; // per individual
  percentage: number; // 0–100
  isBlocked: boolean;
  blockingReason?: string;
  isAsaba: boolean; // residuary heir
  explanation: string[]; // step-by-step fiqh explanation lines
}

export interface CalculationStep {
  step: number;
  title: string;
  description: string;
  amount?: number;
}

export interface MirathiResult {
  valid: boolean;
  errorKey?: string;
  madhab: Madhab;
  grossEstate: number;
  debts: number;
  funeralCosts: number;
  wasiyyahApplied: number;
  wasiyyahCapped: boolean;
  netEstate: number;
  heirs: HeirResult[];
  totalDistributed: number;
  undistributed: number; // should be 0 in valid cases
  awlApplied: boolean;
  raddApplied: boolean;
  awlDenominator?: number; // original denominator before awl
  awlNumeratorSum?: number; // sum of numerators before awl
  steps: CalculationStep[];
}
