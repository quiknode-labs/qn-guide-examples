"use client";

import { useState, useMemo } from "react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import clsx from "clsx";
import type { ChartConfig, ColumnMeta } from "@/types";
import { autoDetectChartConfig } from "@/lib/chart-utils";
import { formatNumber } from "@/lib/format";
import { useQnChartTheme } from "@/qn-kit/adapters/chart";
import { QnEmptyState, QnSelect } from "@/qn-kit/react";

interface ResultsChartProps {
  meta: ColumnMeta[];
  data: Record<string, unknown>[];
  chartConfig?: ChartConfig;
}

type ChartType = "bar" | "line" | "area";

const CHART_TYPES: { value: ChartType; label: string }[] = [
  { value: "bar", label: "Bar" },
  { value: "line", label: "Line" },
  { value: "area", label: "Area" },
];

function isNumericType(type: string): boolean {
  const lower = type.toLowerCase();
  return (
    lower.includes("int") ||
    lower.includes("float") ||
    lower.includes("decimal") ||
    lower.includes("double")
  );
}

export default function ResultsChart({
  meta,
  data,
  chartConfig,
}: ResultsChartProps) {
  const defaultConfig = chartConfig || autoDetectChartConfig(meta, data);
  // Colours read from the kit tokens; re-read when the reader toggles light and dark.
  const theme = useQnChartTheme();
  const getChartColor = (i: number) => theme.series[i % theme.series.length];

  const [chartType, setChartType] = useState<ChartType>(
    defaultConfig?.type || "bar"
  );
  const [xKey, setXKey] = useState(defaultConfig?.xKey || meta[0]?.name || "");
  const [selectedYKeys, setSelectedYKeys] = useState<string[]>(
    defaultConfig?.yKeys.filter((k) => k.length > 0) || []
  );

  const numericColumns = useMemo(
    () => meta.filter((col) => isNumericType(col.type)),
    [meta]
  );
  const allColumns = meta.map((col) => col.name);

  function toggleYKey(key: string) {
    setSelectedYKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  }

  if (data.length === 0) {
    return (
      <QnEmptyState
        title="No data to chart"
        description="The query returned no rows. Try another parameter value."
      />
    );
  }

  const activeYKeys =
    selectedYKeys.length > 0
      ? selectedYKeys
      : numericColumns.slice(0, 2).map((c) => c.name);

  const chartData = data.map((row) => {
    const processed: Record<string, unknown> = {};
    processed[xKey] = row[xKey];
    for (const key of activeYKeys) {
      const val = row[key];
      processed[key] = typeof val === "number" ? val : Number(val) || 0;
    }
    return processed;
  });

  const commonProps = {
    data: chartData,
    margin: { top: 8, right: 8, left: 8, bottom: 8 },
  };

  const xAxisEl = (
    <XAxis
      dataKey={xKey}
      tick={{ fontSize: 11, fill: theme.mutedText, fontFamily: theme.fontMono }}
      tickLine={false}
      axisLine={{ stroke: theme.axis }}
    />
  );

  const yAxisEl = (
    <YAxis
      tick={{ fontSize: 11, fill: theme.mutedText, fontFamily: theme.fontMono }}
      tickLine={false}
      axisLine={false}
      tickFormatter={(v: number) => formatNumber(v)}
    />
  );

  const gridEl = (
    <CartesianGrid strokeDasharray="3 3" stroke={theme.grid} vertical={false} />
  );

  const tooltipEl = (
    <Tooltip
      contentStyle={{
        backgroundColor: theme.tooltipBackground,
        border: `1px solid ${theme.tooltipBorder}`,
        borderRadius: 2,
        fontSize: 13,
        fontFamily: theme.fontSans,
        color: theme.text,
      }}
      labelStyle={{ color: theme.mutedText, fontFamily: theme.fontMono }}
      cursor={{ fill: theme.grid, fillOpacity: 0.4 }}
      formatter={(value: number) => formatNumber(value)}
    />
  );

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-wrap gap-4 rounded-sm border border-border p-3">
        {/* Chart type */}
        <div className="qn-field">
          <p className="qn-field__label">Chart type</p>
          <div className="qn-segmented" role="group" aria-label="Chart type">
            {CHART_TYPES.map((ct) => (
              <button
                key={ct.value}
                type="button"
                onClick={() => setChartType(ct.value)}
                aria-pressed={chartType === ct.value}
              >
                {ct.label}
              </button>
            ))}
          </div>
        </div>

        {/* X-axis */}
        <div className="space-y-1">
          <QnSelect
            label="X-axis"
            value={xKey}
            onChange={(e) => setXKey(e.target.value)}
          >
            {allColumns.map((col) => (
              <option key={col} value={col}>
                {col}
              </option>
            ))}
          </QnSelect>
        </div>

        {/* Y-axis columns */}
        <div className="qn-field flex-1 min-w-[200px]">
          <p className="qn-field__label">Y-axis (select columns)</p>
          <div className="flex flex-wrap gap-1.5">
            {numericColumns.map((col, i) => (
              <button
                key={col.name}
                type="button"
                onClick={() => toggleYKey(col.name)}
                aria-pressed={activeYKeys.includes(col.name)}
                className={clsx(
                  "qn-btn qn-btn--size-xs font-mono",
                  activeYKeys.includes(col.name) ? "qn-btn--outline" : "qn-btn--ghost text-muted-foreground"
                )}
              >
                {activeYKeys.includes(col.name) && (
                  // The series colour as an 8px mark, matching the chart.
                  <span
                    className="inline-block h-2 w-2 rounded-sm"
                    style={{ backgroundColor: getChartColor(activeYKeys.indexOf(col.name)) }}
                    aria-hidden="true"
                  />
                )}
                {col.name}
              </button>
            ))}
            {numericColumns.length === 0 && (
              <span className="text-[13px] text-muted-foreground">
                No numeric columns available
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Chart */}
      {activeYKeys.length === 0 ? (
        <QnEmptyState
          title="Nothing selected to chart"
          description="Select at least one numeric column for the Y-axis."
        />
      ) : (
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            {chartType === "bar" ? (
              <BarChart {...commonProps}>
                {gridEl}
                {xAxisEl}
                {yAxisEl}
                {tooltipEl}
                <Legend wrapperStyle={{ fontSize: 13, fontFamily: theme.fontSans, color: theme.text }} />
                {activeYKeys.map((key, i) => (
                  <Bar
                    key={key}
                    dataKey={key}
                    fill={getChartColor(i)}
                    radius={[2, 2, 0, 0]}
                  />
                ))}
              </BarChart>
            ) : chartType === "line" ? (
              <LineChart {...commonProps}>
                {gridEl}
                {xAxisEl}
                {yAxisEl}
                {tooltipEl}
                <Legend wrapperStyle={{ fontSize: 13, fontFamily: theme.fontSans, color: theme.text }} />
                {activeYKeys.map((key, i) => (
                  <Line
                    key={key}
                    type="monotone"
                    dataKey={key}
                    stroke={getChartColor(i)}
                    strokeWidth={2}
                    dot={false}
                  />
                ))}
              </LineChart>
            ) : (
              <AreaChart {...commonProps}>
                {gridEl}
                {xAxisEl}
                {yAxisEl}
                {tooltipEl}
                <Legend wrapperStyle={{ fontSize: 13, fontFamily: theme.fontSans, color: theme.text }} />
                {activeYKeys.map((key, i) => (
                  <Area
                    key={key}
                    type="monotone"
                    dataKey={key}
                    stroke={getChartColor(i)}
                    fill={getChartColor(i)}
                    fillOpacity={0.15}
                    strokeWidth={2}
                  />
                ))}
              </AreaChart>
            )}
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
