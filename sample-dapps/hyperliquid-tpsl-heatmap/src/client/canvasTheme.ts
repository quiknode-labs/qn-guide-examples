// Canvas colours from the Quicknode sample app kit tokens.
// Canvas can't read var(--qn-*), so resolve the tokens at runtime and again when the theme changes.
// Same pattern as the kit's adapters/chart.ts (qnChartTheme / onQnThemeChange), which the kit sync
// copies only into apps with a chart library; this app draws on a plain canvas.
import { useEffect, useState } from 'react';

export interface CanvasTheme {
  background: string;
  text: string;
  mutedText: string;
  grid: string;
  /** Alternate row fill (the kit's table hover surface). */
  stripe: string;
  /** Heat intensity: --qn-chart-1 at increasing alpha. */
  heat: string;
  /** Take-profit share and the bid line. */
  up: string;
  /** Stop-loss share and the ask line. */
  down: string;
  fontMono: string;
}

const FALLBACK: CanvasTheme = {
  background: 'rgb(255, 255, 255)',
  text: 'rgb(33, 37, 32)',
  mutedText: 'rgb(91, 96, 88)',
  grid: 'rgb(225, 228, 222)',
  stripe: 'rgb(244, 245, 242)',
  heat: 'rgb(38, 96, 44)',
  up: 'rgb(29, 120, 46)',
  down: 'rgb(194, 51, 43)',
  fontMono: '"Geist Mono", ui-monospace, monospace',
};

let probe: HTMLSpanElement | null = null;

/** Resolve any CSS colour (oklch, color-mix, var()) to rgb()/rgba(), which canvas accepts. */
function resolveColor(value: string): string {
  if (typeof document === 'undefined' || !value) return value;
  probe ??= Object.assign(document.createElement('span'), { hidden: true });
  if (!probe.isConnected) document.body.appendChild(probe);
  probe.style.color = '';
  probe.style.color = value;
  const resolved = getComputedStyle(probe).color;
  if (!/oklch|oklab|lab\(|lch\(|color\(/.test(resolved)) return resolved;
  const ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d');
  if (!ctx) return resolved;
  ctx.fillStyle = resolved;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
  return a === 255 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${+(a / 255).toFixed(3)})`;
}

export function readCanvasTheme(): CanvasTheme {
  if (typeof document === 'undefined') return FALLBACK;
  const css = getComputedStyle(document.documentElement);
  const token = (name: string) => resolveColor(css.getPropertyValue(`--qn-${name}`).trim());
  return {
    background: token('card'),
    text: token('foreground'),
    mutedText: token('muted-foreground'),
    grid: token('border'),
    stripe: token('accent'),
    heat: token('chart-1'),
    up: token('up'),
    down: token('down'),
    fontMono: css.getPropertyValue('--qn-font-mono').trim() || FALLBACK.fontMono,
  };
}

/** Call fn whenever the kit theme changes (data-theme or the dark class on <html>). */
export function onThemeChange(fn: () => void): () => void {
  const observer = new MutationObserver(fn);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
  return () => observer.disconnect();
}

export function useCanvasTheme(): CanvasTheme {
  const [theme, setTheme] = useState<CanvasTheme>(FALLBACK);
  useEffect(() => {
    const update = () => setTheme(readCanvasTheme());
    update();
    // Fonts change text metrics on the canvas: redraw once Geist Mono is ready.
    document.fonts?.ready.then(update).catch(() => {});
    return onThemeChange(update);
  }, []);
  return theme;
}

/** rgb(r, g, b) → rgba(r, g, b, a). */
export function withAlpha(color: string, alpha: number): string {
  const m = color.match(/rgba?\(([^)]+)\)/);
  if (!m) return color;
  const [r, g, b] = m[1].split(',').map((part) => part.trim());
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`;
}
