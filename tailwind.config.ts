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
        cream: "#fff8f0",
        peach: "#ffe4cc",
        apricot: "#ffc999",
        coral: "#ff9f6b",
        ink: "#3d2f2a",
      },
      fontFamily: {
        display: ["var(--font-nunito)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        block: "4px 4px 0 0 rgba(61, 47, 42, 0.15)",
        "block-sm": "2px 2px 0 0 rgba(61, 47, 42, 0.12)",
      },
    },
  },
  plugins: [],
};

export default config;
