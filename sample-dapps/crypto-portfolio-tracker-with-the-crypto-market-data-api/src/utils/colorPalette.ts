// Chart colours come from the Quicknode sample app kit (useQnChartTheme() in src/qn-kit/adapters/chart.ts),
// so they follow the light and dark theme. This helper adds transparency to a resolved rgb() colour for area fills.
export const withAlpha = (color: string, alpha: number) => {
  const m = color.match(/rgba?\(([^,]+),\s*([^,]+),\s*([^,)]+)/);
  return m ? `rgba(${m[1]}, ${m[2]}, ${m[3]}, ${alpha})` : color;
};
