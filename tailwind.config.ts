import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#0a0a0f",
        card: "#111118",
        border: "#1e1e2e",
        green: "#2ecc71",
        red: "#e74c3c",
        amber: "#f39c12",
        muted: "#6b7280",
        text: "#e8e8f0",
      },
      fontFamily: {
        mono: ["DM Mono", "monospace"],
        heading: ["Bebas Neue", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
