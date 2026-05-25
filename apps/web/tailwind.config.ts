import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#FF6B35",
        secondary: "#1A1A2E",
        accent: "#16213E",
        success: "#4CAF50",
        surface: "#F7F7F4",
        line: "#E7E2DC",
      },
      fontFamily: {
        display: ["var(--font-sora)", "sans-serif"],
        body: ["var(--font-dm-sans)", "sans-serif"],
      },
      boxShadow: {
        soft: "0 18px 45px rgba(26, 26, 46, 0.10), 0 6px 18px rgba(26, 26, 46, 0.06)",
      },
    },
  },
  plugins: [],
};

export default config;
