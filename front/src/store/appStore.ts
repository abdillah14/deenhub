import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";

import type { AppLanguage } from "../i18n";
import { i18n } from "../i18n";

const KEYS = {
  setupComplete: "@deenhub:setup_complete",
  language: "@deenhub:selected_language",
  theme: "@deenhub:theme_preference",
} as const;

export type ThemePreference = "light" | "dark" | "system";

type AppState = {
  hydrated: boolean;
  setupComplete: boolean;
  language: AppLanguage;
  themePreference: ThemePreference;
  hydrate: () => Promise<void>;
  setLanguage: (lang: AppLanguage) => Promise<void>;
  completeSetup: (lang: AppLanguage) => Promise<void>;
  setThemePreference: (t: ThemePreference) => Promise<void>;
};

async function persistLanguage(lang: AppLanguage) {
  await AsyncStorage.setItem(KEYS.language, lang);
  await i18n.changeLanguage(lang);
}

export const useAppStore = create<AppState>((set) => ({
  hydrated: false,
  setupComplete: false,
  language: "en",
  themePreference: "system",

  hydrate: async () => {
    try {
      const [setupRaw, langRaw, themeRaw] = await Promise.all([
        AsyncStorage.getItem(KEYS.setupComplete),
        AsyncStorage.getItem(KEYS.language),
        AsyncStorage.getItem(KEYS.theme),
      ]);

      const setupComplete = setupRaw === "true";
      const language = (langRaw as AppLanguage | null) ?? "en";
      const themePreference = (themeRaw as ThemePreference | null) ?? "system";

      if (["en", "sw", "fr"].includes(language)) {
        await i18n.changeLanguage(language);
      } else {
        await i18n.changeLanguage("en");
      }

      set({
        hydrated: true,
        setupComplete,
        language: ["en", "sw", "fr"].includes(language) ? language : "en",
        themePreference: ["light", "dark", "system"].includes(themePreference)
          ? themePreference
          : "system",
      });
    } catch {
      set({ hydrated: true, setupComplete: false, language: "en", themePreference: "system" });
      await i18n.changeLanguage("en");
    }
  },

  setLanguage: async (lang) => {
    await persistLanguage(lang);
    set({ language: lang });
  },

  completeSetup: async (lang) => {
    try {
      await AsyncStorage.multiSet([
        [KEYS.setupComplete, "true"],
        [KEYS.language, lang],
      ]);
      await i18n.changeLanguage(lang);
      set({ setupComplete: true, language: lang });
    } catch {
      await persistLanguage(lang);
      set({ setupComplete: true, language: lang });
    }
  },

  setThemePreference: async (t) => {
    await AsyncStorage.setItem(KEYS.theme, t);
    set({ themePreference: t });
  },
}));
