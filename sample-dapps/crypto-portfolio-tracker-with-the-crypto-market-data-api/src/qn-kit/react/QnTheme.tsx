"use client";
// Quicknode sample app kit: theme. Edit sample-dapps/_qn-app-kit/ and run: node scripts/sync-qn-app-kit.mjs --all
// The toggle button; the helpers (setQnTheme, qnThemeScript…) are in theme.ts.
import { IconMoon, IconSun } from "./icons";
import { setQnTheme } from "./theme";

/** Icon button. Both icons render; CSS shows the right one, so server and client markup match. */
export function QnThemeToggle() {
  return (
    <button
      type="button"
      className="qn-app__icon-btn"
      aria-label="Toggle light and dark theme"
      title="Toggle theme"
      onClick={() => setQnTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark")}
    >
      <IconMoon className="qn-icon qn-app__theme-light" />
      <IconSun className="qn-icon qn-app__theme-dark" />
    </button>
  );
}
