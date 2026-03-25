import Constants from "expo-constants";
import * as Location from "expo-location";
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Linking, NativeModules, Pressable, ScrollView, Text, View } from "react-native";

import { Screen } from "../components/Screen";
import { MOCK_MOSQUES, type Mosque } from "../data/mosques";

const MosquesMapContent = lazy(() => import("./MosquesMapContent"));

const DEFAULT_CENTER: [number, number] = [36.8219, -1.2921];

function getAccessToken(): string {
  return (
    process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN ??
    (Constants.expoConfig?.extra as { mapboxAccessToken?: string } | undefined)?.mapboxAccessToken ??
    ""
  );
}

function isMapboxNativeAvailable(): boolean {
  return NativeModules.RNMBXModule != null;
}

export function MosquesScreen() {
  const { t } = useTranslation();
  const token = useMemo(() => getAccessToken(), []);
  const mapNative = useMemo(() => isMapboxNativeAvailable(), []);
  const [permission, setPermission] = useState<"unknown" | "granted" | "denied">("unknown");
  const [center, setCenter] = useState<[number, number]>(DEFAULT_CENTER);
  const [selected, setSelected] = useState<Mosque | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (cancelled) return;
        if (status !== "granted") {
          setPermission("denied");
          return;
        }
        setPermission("granted");
        const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        if (cancelled) return;
        setCenter([pos.coords.longitude, pos.coords.latitude]);
      } catch {
        if (!cancelled) setPermission("denied");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!token) {
    return (
      <Screen>
        <View className="flex-1 px-5 justify-center">
          <Text className="text-lg text-slate-700 dark:text-slate-200 text-center">{t("mosques.mapboxTokenMissing")}</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen edges={["top"]}>
      <View className="flex-1">
        <View className="px-5 pt-3 pb-2">
          <Text className="text-2xl font-bold text-primary dark:text-slate-100">{t("mosques.title")}</Text>
          <Text className="text-slate-500 dark:text-slate-400 text-sm">
            {mapNative ? t("mosques.tapMarker") : t("mosques.tapList")}
          </Text>
        </View>

        {!mapNative && (
          <View className="px-5 pb-3">
            <Text className="text-sm text-slate-600 dark:text-slate-300 leading-5">{t("mosques.nativeMapUnavailable")}</Text>
          </View>
        )}

        {permission === "denied" && (
          <View className="px-5 pb-2 flex-row items-center justify-between">
            <Text className="text-slate-600 dark:text-slate-300 flex-1 pr-2">{t("mosques.locationDenied")}</Text>
            <Pressable onPress={() => void Linking.openSettings()} className="rounded-xl bg-primary px-3 py-2">
              <Text className="text-white text-sm">{t("mosques.openSettings")}</Text>
            </Pressable>
          </View>
        )}

        {mapNative ? (
          <Suspense
            fallback={
              <View className="flex-1 items-center justify-center py-20">
                <ActivityIndicator size="large" color="#1e3a5f" />
                <Text className="mt-3 text-slate-500">{t("mosques.loadingMap")}</Text>
              </View>
            }
          >
            <MosquesMapContent accessToken={token} center={center} onSelectMosque={setSelected} />
          </Suspense>
        ) : (
          <ScrollView className="flex-1 px-4" contentContainerStyle={{ paddingBottom: 16 }}>
            {MOCK_MOSQUES.map((m) => (
              <Pressable
                key={m.id}
                onPress={() => setSelected(m)}
                className="mb-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-4 active:opacity-90"
              >
                <Text className="text-lg font-semibold text-primary dark:text-slate-100">{m.nameKey}</Text>
                <Text className="text-slate-500 dark:text-slate-400 text-sm mt-1">{t("mosques.tapForTimes")}</Text>
              </Pressable>
            ))}
          </ScrollView>
        )}

        {selected && (
          <View className="mx-4 mb-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4">
            <Text className="text-lg font-bold text-primary dark:text-slate-100 mb-2">{selected.nameKey}</Text>
            <Text className="text-slate-500 dark:text-slate-400 mb-2">{t("mosques.iqamah")}</Text>
            <View className="flex-row flex-wrap gap-x-4 gap-y-1">
              <Text className="text-slate-700 dark:text-slate-200">
                {t("mosques.fajr")}: {selected.iqamah.fajr}
              </Text>
              <Text className="text-slate-700 dark:text-slate-200">
                {t("mosques.dhuhr")}: {selected.iqamah.dhuhr}
              </Text>
              <Text className="text-slate-700 dark:text-slate-200">
                {t("mosques.asr")}: {selected.iqamah.asr}
              </Text>
              <Text className="text-slate-700 dark:text-slate-200">
                {t("mosques.maghrib")}: {selected.iqamah.maghrib}
              </Text>
              <Text className="text-slate-700 dark:text-slate-200">
                {t("mosques.isha")}: {selected.iqamah.isha}
              </Text>
            </View>
            <Pressable onPress={() => setSelected(null)} className="mt-3 self-end">
              <Text className="text-primary dark:text-accent">{t("common.cancel")}</Text>
            </Pressable>
          </View>
        )}
      </View>
    </Screen>
  );
}
