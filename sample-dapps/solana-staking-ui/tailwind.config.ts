import type { Config } from "tailwindcss";

export default {
  // Colours, radius, fonts and weight come from the Quicknode sample app kit.
  presets: [require("./qn-kit/tailwind/preset.cjs")],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./utils/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {}
  },
  plugins: []
} satisfies Config;
