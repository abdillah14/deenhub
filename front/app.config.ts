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
    [
      "expo-font",
      {
        "fonts": ["node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.ttf"]
      }
    ],
  ],
  extra: {
     eas: {
    projectId: "2bd60d48-c03d-4645-b733-b38d1366747d",
  },
  },
};

export default config;
