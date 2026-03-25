import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";

import { ADHKAR_PRESETS } from "../data/adhkarPresets";

const STORAGE_KEY = "@deenhub:tasbih_v1";

export type CustomAdhkar = { id: string; label: string };

type PersistedShape = {
  selectedId: string;
  counts: Record<string, number>;
  goals: Record<string, number>;
  custom: CustomAdhkar[];
};

function buildDefaults(): { counts: Record<string, number>; goals: Record<string, number> } {
  const counts: Record<string, number> = {};
  const goals: Record<string, number> = {};
  for (const p of ADHKAR_PRESETS) {
    counts[p.id] = 0;
    goals[p.id] = p.defaultGoal;
  }
  return { counts, goals };
}

function mergePersisted(parsed: Partial<PersistedShape> | null): PersistedShape {
  const defaults = buildDefaults();
  const counts = { ...defaults.counts, ...parsed?.counts };
  const goals = { ...defaults.goals, ...parsed?.goals };
  const custom = Array.isArray(parsed?.custom) ? parsed!.custom : [];
  for (const c of custom) {
    if (counts[c.id] === undefined) counts[c.id] = 0;
    if (goals[c.id] === undefined) goals[c.id] = 33;
  }
  let selectedId = parsed?.selectedId ?? ADHKAR_PRESETS[0]?.id ?? "subhan";
  const allIds = new Set([...ADHKAR_PRESETS.map((p) => p.id), ...custom.map((c) => c.id)]);
  if (!allIds.has(selectedId)) selectedId = ADHKAR_PRESETS[0]?.id ?? "subhan";
  return { selectedId, counts, goals, custom };
}

type TasbihState = {
  hydrated: boolean;
  selectedId: string;
  counts: Record<string, number>;
  goals: Record<string, number>;
  custom: CustomAdhkar[];
  hydrate: () => Promise<void>;
  setSelectedId: (id: string) => void;
  increment: () => void;
  resetCurrent: () => void;
  setGoal: (id: string, goal: number) => void;
  addCustom: (label: string) => void;
  removeCustom: (id: string) => void;
};

async function save(state: Pick<TasbihState, "selectedId" | "counts" | "goals" | "custom">) {
  const payload: PersistedShape = {
    selectedId: state.selectedId,
    counts: state.counts,
    goals: state.goals,
    custom: state.custom,
  };
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export const useTasbihStore = create<TasbihState>((set, get) => ({
  hydrated: false,
  selectedId: ADHKAR_PRESETS[0]?.id ?? "subhan",
  counts: {},
  goals: {},
  custom: [],

  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const parsed = raw ? (JSON.parse(raw) as Partial<PersistedShape>) : null;
      const merged = mergePersisted(parsed);
      const defaults = buildDefaults();
      set({
        hydrated: true,
        selectedId: merged.selectedId,
        counts: { ...defaults.counts, ...merged.counts },
        goals: { ...defaults.goals, ...merged.goals },
        custom: merged.custom,
      });
    } catch {
      const d = buildDefaults();
      set({
        hydrated: true,
        selectedId: ADHKAR_PRESETS[0]?.id ?? "subhan",
        counts: d.counts,
        goals: d.goals,
        custom: [],
      });
    }
  },

  setSelectedId: (id) => {
    set({ selectedId: id });
    void save(get());
  },

  increment: () => {
    const { selectedId, counts } = get();
    const next = (counts[selectedId] ?? 0) + 1;
    set({ counts: { ...counts, [selectedId]: next } });
    void save(get());
  },

  resetCurrent: () => {
    const { selectedId, counts } = get();
    set({ counts: { ...counts, [selectedId]: 0 } });
    void save(get());
  },

  setGoal: (id, goal) => {
    const g = Math.max(1, Math.min(999_999, Math.floor(goal)));
    const { goals } = get();
    set({ goals: { ...goals, [id]: g } });
    void save(get());
  },

  addCustom: (label) => {
    const trimmed = label.trim();
    if (!trimmed) return;
    const id = `custom_${Date.now().toString(36)}`;
    const { custom, counts, goals, selectedId } = get();
    if (custom.length >= 8) return;
    set({
      custom: [...custom, { id, label: trimmed }],
      counts: { ...counts, [id]: 0 },
      goals: { ...goals, [id]: 33 },
      selectedId: id,
    });
    void save(get());
  },

  removeCustom: (id) => {
    const { custom, counts, goals, selectedId } = get();
    if (!id.startsWith("custom_")) return;
    const nextCustom = custom.filter((c) => c.id !== id);
    const nextCounts = { ...counts };
    delete nextCounts[id];
    const nextGoals = { ...goals };
    delete nextGoals[id];
    let nextSelected = selectedId;
    if (selectedId === id) {
      nextSelected = ADHKAR_PRESETS[0]?.id ?? nextCustom[0]?.id ?? "subhan";
    }
    set({
      custom: nextCustom,
      counts: nextCounts,
      goals: nextGoals,
      selectedId: nextSelected,
    });
    void save(get());
  },
}));
