# Quicknode sample app kit

The shared look for every app in `sample-dapps/`. **[STANDARD.md](STANDARD.md)** is the spec; **[gallery/index.html](gallery/index.html)** shows every part (serve this folder and open `/gallery/`).

| File | What it is |
|---|---|
| `qn-app-kit.css` | Design system v4 tokens (`--qn-*`, light and dark) and the app components (`qn-btn`, `qn-input`, `qn-card`, `qn-table`, …). Generated from the design team's v4 reference; don't hand-edit. |
| `qn-app-shell.css` | The sample app chrome (header, intro, footer) and layout helpers. |
| `index.css` | Imports both. |
| `react/` | `QnAppShell`, `QnThemeScript` (fonts + theme), `QnThemeToggle`, `QnConfigNotice`, `QnEmptyState`, `QnErrorState`, `QnMetric`, `QnStat`, `QnSelect`, `QnSkeletonRows`, `QnAddress`, icons; `qnHeadHtml()` for a non-React `<head>`. React only; no other dependencies. |
| `adapters/` | Themes for third-party UI, copied only into apps that use the library: `rainbowkit.ts`, `solana-wallet-adapter.css`, `chart.ts` (`useQnChartTheme()` for recharts, chart.js, nivo, lightweight-charts), `html2canvas.ts`, `sonner.css` (toasts), `connectkit.ts`, `reown.ts` (Web3Modal / Reown AppKit; see evm-token-factory), `mantine.ts` (`qnMantineTheme` + `qnMantineCssVariables`; see aml-and-cft-compliant-dapp). |
| `tailwind/preset.cjs` | Tailwind 3 preset: shadcn/ui colour names → kit tokens, radius, fonts, one weight. |
| `tailwind/theme.css` | The same for Tailwind 4 (`@theme inline`). |
| `assets/favicon.svg` | The Q mark. |
| `recipes/shadcn/` | Re-pointed shadcn/ui primitives to copy into an app's `components/ui/`. Not synced. |

## Add the kit to an app

```bash
node scripts/sync-qn-app-kit.mjs sample-dapps/<app>   # copies the kit to <app>/src/qn-kit (or <app>/qn-kit)
```

Then, by stack:

**Next.js (App Router).** In `app/layout.tsx`: import `../qn-kit/index.css` before `globals.css` (in JS, not from `globals.css`), render `<QnThemeScript />` in `<head>` (it loads the fonts and sets the theme), add `suppressHydrationWarning` to `<html>`, and wrap the page content in `<QnAppShell appId="<folder>" name=… sourceUrl=…>`. Copy `qn-kit/assets/favicon.svg` to `app/icon.svg`.

**Vite + React.** In `main.tsx`: `import "./qn-kit/index.css"` first. Paste the output of `qnHeadHtml()` (font links + theme script) into `index.html`'s `<head>`. Wrap `<App />` in `<QnAppShell>`. Copy the favicon to `public/`.

**Tailwind 3.** `presets: [require("./src/qn-kit/tailwind/preset.cjs")]` and delete the app's own `colors`, `borderRadius` and `darkMode`. shadcn/ui components then match with no markup changes; delete their HSL variables from `globals.css`.

**Tailwind 4.** After `@import "tailwindcss";` add only `@import "../qn-kit/tailwind/theme.css";` (the kit CSS itself comes from the layout import above), and delete the app's own colour tokens and dark variant. The kit CSS is unlayered, so it beats Tailwind 4's `@layer utilities`: a utility on a kit element (`px-0` on a `qn-btn`) is ignored. Use a kit modifier (`qn-btn--size-icon`) or a plain element instead.

**No Tailwind.** Use the `qn-*` classes directly.

**Plain HTML (no bundler).** Link `qn-kit/index.css`, paste `qnHeadHtml()`'s output into `<head>`, and copy the shell markup from the gallery.

**Fonts.** Never `@import` fonts from CSS: bundlers drop or reject an `@import` that lands after other CSS, and text falls back to system fonts with no error. Check with `document.fonts.check('14px Geist')` in the console.

Then replace hard-coded colours and fonts in the app with tokens, and route loading, empty, error and missing-config states through the kit components (STANDARD.md §4).

## Missing-config check in Next.js

Decide `QnConfigNotice` on the server, at request time. In a static page or layout, Next.js evaluates `process.env` once at build time, so a production build made with the key never shows the notice, and one made without it shows the notice forever. Make the route dynamic before reading env: `await connection()` from `next/server` (Next 15+), or `export const dynamic = "force-dynamic"`. Never pass the values themselves to the client, only the names that are missing.

## Change the kit

Edit the files here, then update every app's copy:

```bash
node scripts/sync-qn-app-kit.mjs --all          # write
node scripts/sync-qn-app-kit.mjs --all --check  # CI: fail on drift
```
