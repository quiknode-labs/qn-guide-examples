// Quicknode sample app kit: Tailwind 3 preset.
// Edit sample-dapps/_qn-app-kit/ and run: node scripts/sync-qn-app-kit.mjs --all
//
//   // tailwind.config.js
//   presets: [require("./src/qn-kit/tailwind/preset.cjs")],
//
// It maps the shadcn/ui colour names (background, foreground, primary, card, muted, border …)
// to the kit tokens, so existing shadcn components take the Quicknode look with no markup
// changes. Remove the app's own `colors` and `borderRadius` blocks so these win.
const v = (name) => `var(--qn-${name})`;

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["variant", ["&:is(.dark *)", '&:is([data-theme="dark"] *)']],
  theme: {
    extend: {
      colors: {
        border: v("border"),
        input: v("input"),
        ring: v("ring"),
        background: v("background"),
        foreground: v("foreground"),
        primary: { DEFAULT: v("primary"), foreground: v("primary-foreground"), hover: v("primary-hover") },
        secondary: { DEFAULT: v("secondary"), foreground: v("secondary-foreground") },
        destructive: { DEFAULT: v("destructive"), foreground: v("destructive-foreground"), subtle: v("destructive-subtle") },
        success: { DEFAULT: v("success"), subtle: v("success-subtle") },
        warning: { DEFAULT: v("warning"), subtle: v("warning-subtle") },
        info: { DEFAULT: v("info"), subtle: v("info-subtle") },
        muted: { DEFAULT: v("muted"), foreground: v("muted-foreground") },
        accent: { DEFAULT: v("accent"), foreground: v("accent-foreground") },
        popover: { DEFAULT: v("popover"), foreground: v("popover-foreground") },
        card: { DEFAULT: v("card"), foreground: v("card-foreground") },
        brand: { DEFAULT: v("brand"), ink: v("brand-ink"), subtle: v("brand-subtle") },
        up: { DEFAULT: v("up"), subtle: v("up-subtle") },
        down: { DEFAULT: v("down"), subtle: v("down-subtle") },
        chart: { 1: v("chart-1"), 2: v("chart-2"), 3: v("chart-3"), 4: v("chart-4"), 5: v("chart-5") },
      },
      borderRadius: { sm: "2px", DEFAULT: "4px", md: "4px", lg: "4px", xl: "6px" },
      fontFamily: {
        sans: [v("font-sans")],
        display: [v("font-display")],
        mono: [v("font-mono")],
      },
      fontWeight: { medium: "400", semibold: "400", bold: "400" },
    },
  },
};
