import type { Config } from "tailwindcss";

// Colours, radius, fonts and the dark variant come from the Quicknode sample app kit.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const qnPreset = require("./qn-kit/tailwind/preset.cjs");

const config: Config = {
  presets: [qnPreset],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  plugins: [],
};
export default config;
