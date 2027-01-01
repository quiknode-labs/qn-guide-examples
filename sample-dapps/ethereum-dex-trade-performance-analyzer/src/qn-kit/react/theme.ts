// Quicknode sample app kit: theme helpers (no components, so React Fast Refresh and lint stay happy).
// Edit sample-dapps/_qn-app-kit/ and run: node scripts/sync-qn-app-kit.mjs --all
//
// The theme lives on <html>: data-theme="light|dark" for the kit, plus the `dark` class so
// Tailwind `dark:` utilities and shadcn components follow. The choice is kept in localStorage.

export const QN_THEME_KEY = "qn-theme";
export type QnThemeDefault = "system" | "light" | "dark";

/** Geist and Geist Mono (OFL). Loaded from <head>, not a CSS @import: bundlers drop or reject an
 *  @import that lands after other CSS (Tailwind 4, RainbowKit), and text falls back silently. */
export const QN_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Geist:wght@400;500&family=Geist+Mono:wght@400&display=swap";

/** Inline script for <head>: sets the theme before first paint (no flash). */
export function qnThemeScript(defaultTheme: QnThemeDefault = "system") {
  return `(function(){try{var t=localStorage.getItem("${QN_THEME_KEY}");if(t!=="light"&&t!=="dark"){t=${
    defaultTheme === "system" ? `matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"` : `"${defaultTheme}"`
  }}var d=document.documentElement;d.setAttribute("data-theme",t);d.classList.toggle("dark",t==="dark");d.style.colorScheme=t}catch(e){}})()`;
}

/** For a <head> React doesn't render (Vite's index.html, plain HTML): the font links and the theme script. */
export function qnHeadHtml(defaultTheme: QnThemeDefault = "system") {
  return [
    `<link rel="preconnect" href="https://fonts.googleapis.com" />`,
    `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />`,
    `<link rel="stylesheet" href="${QN_FONTS_HREF}" />`,
    `<script>${qnThemeScript(defaultTheme)}</script>`,
  ].join("\n");
}

/** Switch the theme from code (the header toggle uses this). */
export function setQnTheme(theme: "light" | "dark") {
  const d = document.documentElement;
  d.setAttribute("data-theme", theme);
  d.classList.toggle("dark", theme === "dark");
  d.style.colorScheme = theme;
  try {
    localStorage.setItem(QN_THEME_KEY, theme);
  } catch {
    /* private mode */
  }
}

/** Call fn whenever the kit theme changes (data-theme or the dark class on <html>). Returns an unsubscribe. */
export function onQnThemeChange(fn: () => void): () => void {
  if (typeof document === "undefined") return () => {};
  const observer = new MutationObserver(fn);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
  return () => observer.disconnect();
}
