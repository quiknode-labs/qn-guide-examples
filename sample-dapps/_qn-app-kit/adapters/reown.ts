// Quicknode sample app kit: Web3Modal / Reown AppKit theme. Edit sample-dapps/_qn-app-kit/ and run: node scripts/sync-qn-app-kit.mjs --all
//
//   const modal = createWeb3Modal({ ..., themeMode: qnWeb3ModalThemeMode(), themeVariables: qnWeb3ModalThemeVariables })
//   syncWeb3ModalTheme(modal)
//
// Web3Modal writes these variables on :root, and the kit swaps its --qn-* tokens on <html>, so the
// accent, font and the colour mix follow the kit's light/dark toggle with no re-render. The modal's own
// light/dark palette is a separate mode, so syncWeb3ModalTheme() mirrors <html data-theme> into it.
// Its built-in strings ("Connect Wallet", "All Wallets") stay title case; the theme can't change them.
// Its 500/600 font weights are reset to 400 in app/globals.css (`html:root { --wui-font-weight-* }`).

const qn = (name: string) => `var(--qn-${name})`;

export const qnWeb3ModalThemeVariables = {
  "--w3m-accent": qn("primary"),
  "--w3m-color-mix": qn("background"),
  "--w3m-color-mix-strength": 40,
  "--w3m-font-family": qn("font-sans"),
  // Web3Modal multiplies this up to 9x (modal corners): 0.5px keeps corners at 2–4px like the kit.
  "--w3m-border-radius-master": "0.5px",
  "--w3m-z-index": 60,
};

type ThemeMode = "light" | "dark";

/** The kit's current theme, set on <html> by QnThemeScript before first paint. */
export function qnWeb3ModalThemeMode(): ThemeMode {
  if (typeof document === "undefined") return "light";
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

/** Follow the kit's theme toggle. Returns a function that stops following. */
export function syncWeb3ModalTheme(modal: { setThemeMode: (mode: ThemeMode) => void }) {
  if (typeof document === "undefined") return () => {};
  const update = () => modal.setThemeMode(qnWeb3ModalThemeMode());
  update();
  const observer = new MutationObserver(update);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
  return () => observer.disconnect();
}
