import type { Config } from "tailwindcss";

// Colours, radius, fonts, one weight and the dark variant come from the Quicknode sample app kit.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const qnPreset = require("./qn-kit/tailwind/preset.cjs");

const config: Config = {
  presets: [qnPreset],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
    "./qn-kit/react/**/*.{ts,tsx}"
  ],
  plugins: []
};

export default config;
