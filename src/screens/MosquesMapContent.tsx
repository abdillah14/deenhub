import Mapbox, { Camera, MapView, PointAnnotation, StyleURL, UserLocation } from "@rnmapbox/maps";
import { useEffect } from "react";
import { View } from "react-native";

import type { Mosque } from "../data/mosques";
import { MOCK_MOSQUES } from "../data/mosques";

type Props = {
  accessToken: string;
  center: [number, number];
  onSelectMosque: (m: Mosque) => void;
};

/**
 * Loaded only when `NativeModules.RNMBXModule` exists (dev / production build with Mapbox).
 * Do not import this module from the root screen without that guard — the package throws on load otherwise.
 */
export default function MosquesMapContent({ accessToken, center, onSelectMosque }: Props) {
  useEffect(() => {
    void Mapbox.setAccessToken(accessToken);
  }, [accessToken]);

  return (
    <View className="flex-1 rounded-t-3xl overflow-hidden mx-2 mb-2 border border-slate-200 dark:border-slate-700">
      <MapView
        style={{ flex: 1 }}
        styleURL={StyleURL.Street}
        rotateEnabled
        pitchEnabled
        scrollEnabled
        zoomEnabled
      >
        <Camera zoomLevel={13} centerCoordinate={center} animationMode="flyTo" animationDuration={600} />
        <UserLocation visible />
        {MOCK_MOSQUES.map((m) => (
          <PointAnnotation
            key={m.id}
            id={m.id}
            coordinate={[m.lng, m.lat]}
            title={m.nameKey}
            onSelected={() => onSelectMosque(m)}
          >
            <View className="h-4 w-4 rounded-full bg-accent border-2 border-white" />
          </PointAnnotation>
        ))}
      </MapView>
    </View>
  );
}
