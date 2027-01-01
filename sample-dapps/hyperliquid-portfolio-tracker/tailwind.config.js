// Colours, radius, fonts, one weight and the dark variant come from the Quicknode sample app kit.
import qnPreset from "./src/qn-kit/tailwind/preset.cjs";
import tailwindcssAnimate from "tailwindcss-animate";

/** @type {import('tailwindcss').Config} */
export default {
  presets: [qnPreset],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [tailwindcssAnimate],
}
