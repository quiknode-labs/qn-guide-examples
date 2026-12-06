import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

/** @type {import('tailwindcss').Config} */
export default {
  // Colours, radius, fonts and weight come from the Quicknode sample app kit.
  presets: [require("./src/qn-kit/tailwind/preset.cjs")],
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {},
  },
  plugins: [],
};
