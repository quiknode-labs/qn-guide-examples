// Quicknode sample app kit: chart colours. Edit sample-dapps/_qn-app-kit/ and run: node scripts/sync-qn-app-kit.mjs --all
// Copied only into apps that use a chart library (recharts, chart.js, nivo, lightweight-charts).
//
// Chart libraries take colour strings, often for canvas, where var(--qn-*) doesn't work. Read the
// resolved tokens at runtime and read them again when the theme changes:
//
//   const theme = useQnChartTheme()            // React; re-renders on theme change
//   <Line stroke={theme.series[0]} />          // recharts
//   <CartesianGrid stroke={theme.grid} />
//
// Series use --qn-chart-1…12 in order (6–12 are tints and neutrals; prefer five or fewer). Gains and losses use theme.up / theme.down, never new hex values.
import { useEffect, useState } from "react";
import { onQnThemeChange } from "../react/theme";

// Re-exported for apps that imported it from here before it moved to react/theme.ts.
export { onQnThemeChange };

export type QnChartTheme = {
  series: string[];
  up: string;
  down: string;
  /** Neon accent for the latest point or a live marker only. */
  brand: string;
  text: string;
  mutedText: string;
  grid: string;
  axis: string;
  background: string;
  tooltipBackground: string;
  tooltipBorder: string;
  fontSans: string;
  fontMono: string;
};

// Light-theme values (hex approximations of the tokens), used only before the page has styles.
const FALLBACK: QnChartTheme = {
  series: ["#26602c", "#2f6db8", "#e66700", "#2b302a", "#f4c947"],
  up: "#1d782e",
  down: "#c2332b",
  brand: "#5ff36f",
  text: "#212520",
  mutedText: "#5b6058",
  grid: "#e1e4de",
  axis: "#b9beb5",
  background: "#ffffff",
  tooltipBackground: "#ffffff",
  tooltipBorder: "#e1e4de",
  fontSans: "Geist, ui-sans-serif, system-ui, sans-serif",
  fontMono: '"Geist Mono", ui-monospace, monospace',
};

let probe: HTMLSpanElement | null = null;

/** Resolve any CSS colour (oklch, color-mix, var()) to rgb()/rgba(), which every chart library and canvas accepts. */
function resolveColor(value: string): string {
  if (typeof document === "undefined" || !value) return value;
  probe ??= Object.assign(document.createElement("span"), { hidden: true });
  if (!probe.isConnected) document.body.appendChild(probe);
  probe.style.color = "";
  probe.style.color = value;
  const resolved = getComputedStyle(probe).color;
  if (!/oklch|oklab|lab\(|lch\(|color\(/.test(resolved)) return resolved;
  // Newer browsers keep oklch in computed styles: paint it to a 1x1 canvas to get rgba.
  const ctx = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d");
  if (!ctx) return resolved;
  ctx.fillStyle = resolved;
  ctx.fillRect(0, 0, 1, 1);
  // Indexed, not destructured: apps whose tsconfig has no target (ES5) reject iterating ImageData.
  const d = ctx.getImageData(0, 0, 1, 1).data;
  const r = d[0], g = d[1], b = d[2], a = d[3];
  return a === 255 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${+(a / 255).toFixed(3)})`;
}

/** Read the chart colours from the current theme. Safe on the server (returns light fallbacks). */
export function qnChartTheme(): QnChartTheme {
  if (typeof document === "undefined") return FALLBACK;
  const css = getComputedStyle(document.documentElement);
  const token = (name: string) => resolveColor(css.getPropertyValue(`--qn-${name}`).trim());
  return {
    series: Array.from({ length: 12 }, (_, i) => token(`chart-${i + 1}`)),
    up: token("up"),
    down: token("down"),
    brand: token("brand"),
    text: token("foreground"),
    mutedText: token("muted-foreground"),
    grid: token("border"),
    axis: token("input"),
    background: token("card"),
    tooltipBackground: token("popover"),
    tooltipBorder: token("border"),
    fontSans: css.getPropertyValue("--qn-font-sans").trim() || FALLBACK.fontSans,
    fontMono: css.getPropertyValue("--qn-font-mono").trim() || FALLBACK.fontMono,
  };
}

/** React: the chart theme, updated when the reader toggles light and dark. */
export function useQnChartTheme(): QnChartTheme {
  const [theme, setTheme] = useState<QnChartTheme>(FALLBACK);
  useEffect(() => {
    const update = () => setTheme(qnChartTheme());
    update();
    return onQnThemeChange(update);
  }, []);
  return theme;
}
