import type { Config } from "tailwindcss";

// Colours, radius, fonts and the dark variant come from the Quicknode sample app kit.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const qnPreset = require("./src/qn-kit/tailwind/preset.cjs");

const config: Config = {
  presets: [qnPreset],
  content: ["./src/**/*.{ts,tsx}"],
  plugins: [],
};

export default config;
