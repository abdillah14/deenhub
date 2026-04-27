// ─── Mirathi Store ────────────────────────────────────────────────────────────
// Drives the MirathScreen using the focused Fara'id API (faraidApi.ts).
// The "deceased" framing (male/female) is the primary axis of the calculation.

import { create } from "zustand";
import { calculateFaraid } from "../engine/faraidApi";
import type { FaraidInput, FaraidResult } from "../engine/faraidApi";
import type { Madhab } from "../engine/inheritanceTypes";

interface MirathiState {
  // ── Inputs ──────────────────────────────────────────────────────────────────
  deceased: "male" | "female";
  totalEstate: string;
  debts: string;
  funeralCosts: string;
  wasiyyah: string;
  madhab: Madhab;

  // Heirs
  wives: number;       // 0–4, only when deceased = male
  husband: number;     // 0 or 1, only when deceased = female
  sons: number;
  daughters: number;
  hasFather: boolean;
  siblings: number;    // full siblings (brothers + sisters combined)

  // ── Result ──────────────────────────────────────────────────────────────────
  result: FaraidResult | null;

  // ── Actions ─────────────────────────────────────────────────────────────────
  setDeceased: (d: "male" | "female") => void;
  setTotalEstate: (v: string) => void;
  setDebts: (v: string) => void;
  setFuneralCosts: (v: string) => void;
  setWasiyyah: (v: string) => void;
  setMadhab: (m: Madhab) => void;
  setWives: (n: number) => void;
  setHusband: (n: number) => void;
  setSons: (n: number) => void;
  setDaughters: (n: number) => void;
  setHasFather: (v: boolean) => void;
  setSiblings: (n: number) => void;
  calculate: () => void;
  reset: () => void;
}

const parse = (v: string) => Math.max(0, parseFloat(v.replace(/,/g, "")) || 0);

const DEFAULTS = {
  deceased: "male" as const,
  totalEstate: "100000",
  debts: "0",
  funeralCosts: "0",
  wasiyyah: "0",
  madhab: "hanafi" as Madhab,
  wives: 1,
  husband: 0,
  sons: 2,
  daughters: 1,
  hasFather: false,
  siblings: 0,
};

export const useMirathiStore = create<MirathiState>((set, get) => ({
  ...DEFAULTS,
  result: null,

  setDeceased: (d) =>
    set({
      deceased: d,
      // reset spouse fields when switching
      wives: d === "male" ? 1 : 0,
      husband: d === "female" ? 1 : 0,
    }),

  setTotalEstate: (v) => set({ totalEstate: v }),
  setDebts: (v) => set({ debts: v }),
  setFuneralCosts: (v) => set({ funeralCosts: v }),
  setWasiyyah: (v) => set({ wasiyyah: v }),
  setMadhab: (m) => set({ madhab: m }),
  setWives: (n) => set({ wives: Math.min(4, Math.max(0, n)) }),
  setHusband: (n) => set({ husband: Math.min(1, Math.max(0, n)) }),
  setSons: (n) => set({ sons: Math.max(0, n) }),
  setDaughters: (n) => set({ daughters: Math.max(0, n) }),
  setHasFather: (v) => set({ hasFather: v }),
  setSiblings: (n) => set({ siblings: Math.max(0, n) }),

  calculate: () => {
    const s = get();

    // Estate purification (debts + funeral + wasiyyah capped at 1/3)
    const gross = parse(s.totalEstate);
    const debts = parse(s.debts);
    const funeral = parse(s.funeralCosts);
    const afterDebts = Math.max(0, gross - debts - funeral);
    const wasiyyahMax = afterDebts / 3;
    const wasiyyahApplied = Math.min(parse(s.wasiyyah), wasiyyahMax);
    const netEstate = Math.max(0, afterDebts - wasiyyahApplied);

    const input: FaraidInput = {
      deceased: s.deceased,
      wives: s.wives,
      husband: s.husband,
      sons: s.sons,
      daughters: s.daughters,
      father: s.hasFather,
      siblings: s.siblings,
      estate: netEstate,
      madhab: s.madhab,
    };

    // Inject estate-purification lines into explanation
    const result = calculateFaraid(input);

    const purificationLines: string[] = [];
    if (debts > 0 || funeral > 0 || wasiyyahApplied > 0) {
      purificationLines.push(
        `Estate purification: gross ${gross.toFixed(2)} − debts ${debts.toFixed(2)} − funeral ${funeral.toFixed(2)}${wasiyyahApplied > 0 ? ` − wasiyyah ${wasiyyahApplied.toFixed(2)}${wasiyyahApplied < parse(s.wasiyyah) ? " (capped at 1/3)" : ""}` : ""} = net ${netEstate.toFixed(2)}.`,
      );
    }

    set({
      result: {
        ...result,
        explanation: [...purificationLines, ...result.explanation],
      },
    });
  },

  reset: () => set({ ...DEFAULTS, result: null }),
}));
