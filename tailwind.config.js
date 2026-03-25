/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./App.tsx",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#1e3a5f",
          dark: "#152a45",
          light: "#2d4a73",
        },
        surface: {
          DEFAULT: "#f5f7fa",
          dark: "#0f172a",
        },
        accent: {
          DEFAULT: "#c9a227",
          muted: "#e8d48b",
        },
      },
    },
  },
  plugins: [],
};
