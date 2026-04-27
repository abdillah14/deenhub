import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";

import { ADHKAR_PRESETS } from "../data/adhkarPresets";
import {
  type DhikrSession,
  type DailyDhikrHistory,
  type TasbihAchievement,
  createSession,
  computeTasbihAchievements,
} from "../engine/sessionEngine";

const STORAGE_KEY = "@deenhub:tasbih_v2";

export type CustomAdhkar = { id: string; label: string };
export type TasbihMode = "quick" | "guided" | "focus";

type PersistedShape = {
  selectedId: string;
  goals: Record<string, number>;
  custom: CustomAdhkar[];
  history: Record<string, DailyDhikrHistory>;
  achievements: TasbihAchievement[];
  totalGoalsCompleted: number;
  usedDhikrIds: string[];
  vibrationEnabled: boolean;
  mode: TasbihMode;
  currentSession: DhikrSession | null;
};

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function buildDefaultGoals(): Record<string, number> {
  const goals: Record<string, number> = {};
  for (const p of ADHKAR_PRESETS) goals[p.id] = p.defaultGoal;
  return goals;
}

type TasbihState = {
  hydrated: boolean;
  selectedId: string;
  goals: Record<string, number>;
  custom: CustomAdhkar[];
  history: Record<string, DailyDhikrHistory>;
  achievements: TasbihAchievement[];
  totalGoalsCompleted: number;
  usedDhikrIds: Set<string>;
  vibrationEnabled: boolean;
  mode: TasbihMode;
  currentSession: DhikrSession | null;

  // Actions
  hydrate: () => Promise<void>;
  setSelectedId: (id: string) => void;
  setMode: (mode: TasbihMode) => void;
  setGoal: (id: string, goal: number) => void;
  startSession: () => void;
  increment: () => void;
  resetSession: () => void;
  saveSession: () => void;
  addCustom: (label: string) => void;
  removeCustom: (id: string) => void;
  toggleVibration: () => void;

  // Computed helpers
  getTodayTotal: () => number;
  getTodayBreakdown: () => Record<string, number>;
  getCurrentStreak: () => number;
  getWeeklyActivity: () => { date: string; count: number }[];
};

async function persist(state: TasbihState) {
  const payload: PersistedShape = {
    selectedId: state.selectedId,
    goals: state.goals,
    custom: state.custom,
    history: state.history,
    achievements: state.achievements,
    totalGoalsCompleted: state.totalGoalsCompleted,
    usedDhikrIds: Array.from(state.usedDhikrIds),
    vibrationEnabled: state.vibrationEnabled,
    mode: state.mode,
    currentSession: state.currentSession,
  };
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export const useTasbihStore = create<TasbihState>((set, get) => ({
  hydrated: false,
  selectedId: ADHKAR_PRESETS[0]?.id ?? "subhan",
  goals: buildDefaultGoals(),
  custom: [],
  history: {},
  achievements: [],
  totalGoalsCompleted: 0,
  usedDhikrIds: new Set(),
  vibrationEnabled: true,
  mode: "guided",
  currentSession: null,

  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (!raw) {
        set({ hydrated: true });
        return;
      }
      const p = JSON.parse(raw) as Partial<PersistedShape>;
      const goals = { ...buildDefaultGoals(), ...(p.goals ?? {}) };
      const custom: CustomAdhkar[] = Array.isArray(p.custom) ? p.custom : [];
      for (const c of custom) {
        if (goals[c.id] === undefined) goals[c.id] = 33;
      }
      const allIds = new Set([...ADHKAR_PRESETS.map((x) => x.id), ...custom.map((c) => c.id)]);
      let selectedId = p.selectedId ?? ADHKAR_PRESETS[0]?.id ?? "subhan";
      if (!allIds.has(selectedId)) selectedId = ADHKAR_PRESETS[0]?.id ?? "subhan";

      set({
        hydrated: true,
        selectedId,
        goals,
        custom,
        history: p.history ?? {},
        achievements: p.achievements ?? [],
        totalGoalsCompleted: p.totalGoalsCompleted ?? 0,
        usedDhikrIds: new Set(p.usedDhikrIds ?? []),
        vibrationEnabled: p.vibrationEnabled ?? true,
        mode: p.mode ?? "guided",
        currentSession: p.currentSession ?? null,
      });
    } catch {
      set({ hydrated: true });
    }
  },

  setSelectedId: (id) => {
    set({ selectedId: id });
    void persist(get());
  },

  setMode: (mode) => {
    set({ mode });
    void persist(get());
  },

  setGoal: (id, goal) => {
    const g = Math.max(1, Math.min(999_999, Math.floor(goal)));
    const { goals, currentSession } = get();
    const nextSession = currentSession?.dhikrId === id
      ? { ...currentSession, goal: g }
      : currentSession;
    set({ goals: { ...goals, [id]: g }, currentSession: nextSession });
    void persist(get());
  },

  startSession: () => {
    const { selectedId, goals, currentSession } = get();
    // If there's already an active session for this dhikr, resume it
    if (currentSession && currentSession.dhikrId === selectedId && !currentSession.completed) return;
    const goal = goals[selectedId] ?? 33;
    set({ currentSession: createSession(selectedId, goal) });
    void persist(get());
  },

  increment: () => {
    const { selectedId, currentSession, goals, history, usedDhikrIds } = get();
    const today = todayKey();

    // Ensure session exists
    let session = currentSession;
    if (!session || session.dhikrId !== selectedId) {
      session = createSession(selectedId, goals[selectedId] ?? 33);
    }

    const newCount = session.currentCount + 1;
    const wasCompleted = session.completed;
    const nowCompleted = newCount >= session.goal;

    const updatedSession: DhikrSession = {
      ...session,
      currentCount: newCount,
      completed: nowCompleted,
      endTime: nowCompleted ? new Date().toISOString() : session.endTime,
    };

    // Update daily history
    const dayHistory = history[today] ?? {
      date: today,
      totalCount: 0,
      dhikrBreakdown: {},
      sessions: [],
    };
    const breakdown = { ...dayHistory.dhikrBreakdown };
    breakdown[selectedId] = (breakdown[selectedId] ?? 0) + 1;

    const updatedDay: DailyDhikrHistory = {
      ...dayHistory,
      totalCount: dayHistory.totalCount + 1,
      dhikrBreakdown: breakdown,
    };

    const newHistory = { ...history, [today]: updatedDay };
    const newUsed = new Set(usedDhikrIds).add(selectedId);
    const newGoalsCompleted = get().totalGoalsCompleted + (!wasCompleted && nowCompleted ? 1 : 0);

    // Recompute achievements
    const newAchievements = computeTasbihAchievements(
      newHistory,
      get().achievements,
      newGoalsCompleted,
      newUsed,
    );

    set({
      currentSession: updatedSession,
      history: newHistory,
      usedDhikrIds: newUsed,
      totalGoalsCompleted: newGoalsCompleted,
      achievements: newAchievements,
    });
    void persist(get());
  },

  resetSession: () => {
    const { selectedId, goals } = get();
    set({ currentSession: createSession(selectedId, goals[selectedId] ?? 33) });
    void persist(get());
  },

  saveSession: () => {
    const { currentSession, history } = get();
    if (!currentSession) return;
    const today = todayKey();
    const dayHistory = history[today];
    if (!dayHistory) return;

    // Mark session as saved in history sessions list
    const existingIdx = dayHistory.sessions.findIndex((s) => s.id === currentSession.id);
    let updatedSessions: DhikrSession[];
    if (existingIdx >= 0) {
      updatedSessions = dayHistory.sessions.map((s, i) => i === existingIdx ? currentSession : s);
    } else {
      updatedSessions = [...dayHistory.sessions, currentSession];
    }
    const newHistory = {
      ...history,
      [today]: { ...dayHistory, sessions: updatedSessions },
    };
    set({ history: newHistory });
    void persist(get());
  },

  addCustom: (label) => {
    const trimmed = label.trim();
    if (!trimmed) return;
    const { custom, goals } = get();
    if (custom.length >= 8) return;
    const id = `custom_${Date.now().toString(36)}`;
    set({
      custom: [...custom, { id, label: trimmed }],
      goals: { ...goals, [id]: 33 },
      selectedId: id,
    });
    void persist(get());
  },

  removeCustom: (id) => {
    if (!id.startsWith("custom_")) return;
    const { custom, goals, selectedId, currentSession } = get();
    const nextCustom = custom.filter((c) => c.id !== id);
    const nextGoals = { ...goals };
    delete nextGoals[id];
    let nextSelected = selectedId;
    if (selectedId === id) nextSelected = ADHKAR_PRESETS[0]?.id ?? nextCustom[0]?.id ?? "subhan";
    const nextSession = currentSession?.dhikrId === id ? null : currentSession;
    set({ custom: nextCustom, goals: nextGoals, selectedId: nextSelected, currentSession: nextSession });
    void persist(get());
  },

  toggleVibration: () => {
    set((s) => ({ vibrationEnabled: !s.vibrationEnabled }));
    void persist(get());
  },

  getTodayTotal: () => {
    const { history } = get();
    return history[todayKey()]?.totalCount ?? 0;
  },

  getTodayBreakdown: () => {
    const { history } = get();
    return history[todayKey()]?.dhikrBreakdown ?? {};
  },

  getCurrentStreak: () => {
    const { history } = get();
    const sortedDates = Object.keys(history).sort();
    let streak = 0;
    for (let i = sortedDates.length - 1; i >= 0; i--) {
      if ((history[sortedDates[i]!]?.totalCount ?? 0) > 0) streak++;
      else break;
    }
    return streak;
  },

  getWeeklyActivity: () => {
    const { history } = get();
    const result: { date: string; count: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      result.push({ date: key, count: history[key]?.totalCount ?? 0 });
    }
    return result;
  },
}));
