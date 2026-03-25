import type { ExpoConfig } from "expo/config";

const config: ExpoConfig = {
  name: "DeenHub",
  slug: "DeenHub",
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/logo.png",
  userInterfaceStyle: "automatic",
  scheme: "deenhub",
  splash: {
    image: "./assets/logo.png",
    resizeMode: "contain",
    backgroundColor: "#1e3a5f",
  },
  ios: {
    supportsTablet: true,
    bundleIdentifier: "com.deenhub.app",
    infoPlist: {
      NSLocationWhenInUseUsageDescription:
        "DeenHub uses your location to show nearby mosques on the map.",
    },
  },
  android: {
    adaptiveIcon: {
      backgroundColor: "#1e3a5f",
      foregroundImage: "./assets/logo.png",
      backgroundImage: "./assets/logo.png",
      monochromeImage: "./assets/logo.png",
    },
    predictiveBackGestureEnabled: false,
    package: "com.deenhub.app",
    permissions: ["ACCESS_COARSE_LOCATION", "ACCESS_FINE_LOCATION"],
  },
  web: {
    bundler: "metro",
    favicon: "./assets/logo.png",
  },
  plugins: [
    "expo-dev-client",
    "expo-font",
    [
      "@rnmapbox/maps",
      {
        RNMapboxMapsImpl: "mapbox",
      },
    ],
  ],
  extra: {
    mapboxAccessToken: process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN ?? "",
  },
};

export default config;
