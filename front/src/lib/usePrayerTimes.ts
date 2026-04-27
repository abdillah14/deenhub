/**
 * Single source of truth for prayer times across the whole app.
 * HomeScreen, PrayerTracker, and auto-logic all use this hook.
 *
 * When a real prayer-times API is integrated, update getMockPrayerTimes()
 * (or swap this hook's internals) and every screen updates automatically.
 */
import { useMemo } from "react";
import { getMockPrayerTimes, type PrayerSlot } from "./prayerTimes";
import type { PrayerName } from "../types/prayer";

export type PrayerTimesMap = Record<PrayerName, string>; // HH:mm

export function usePrayerTimes(): PrayerTimesMap {
  return useMemo(() => {
    const slots = getMockPrayerTimes();
    const map: Partial<PrayerTimesMap> = {};
    for (const slot of slots) {
      // sunrise is not a tracked prayer — skip it
      if (slot.key !== "sunrise") {
        map[slot.key as PrayerName] = slot.time;
      }
    }
    return map as PrayerTimesMap;
  }, []);
}

/** Non-hook version for use inside engines / store logic */
export function getPrayerTimesMap(): PrayerTimesMap {
  const slots = getMockPrayerTimes();
  const map: Partial<PrayerTimesMap> = {};
  for (const slot of slots) {
    if (slot.key !== "sunrise") {
      map[slot.key as PrayerName] = slot.time;
    }
  }
  return map as PrayerTimesMap;
}
