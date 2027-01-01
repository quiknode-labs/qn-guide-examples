import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TimeRangeSwitch } from "./TimeRangeSwitch";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { useLiquidationTrends } from "@/hooks/useLiquidationTrends";
import { format } from "date-fns";
import { formatCurrency } from "@/lib/utils";
import { useQnChartTheme } from "@/qn-kit/adapters/chart";
import { QnEmptyState, QnErrorState, QnSkeletonRows } from "@/qn-kit/react";

export function LiquidationTrends() {
  const [timeRange, setTimeRange] = useState<"24h" | "7d" | "30d" | "365d">(
    "365d"
  );
  const {
    data: { liquidationsOverTime } = {},
    isLoading,
    error,
    refetch,
  } = useLiquidationTrends(timeRange);
  // Chart colours from the kit tokens, re-read when the theme toggles. Profit is a gain: theme.up.
  const theme = useQnChartTheme();
  const valueColor = theme.series[0];
  const profitColor = theme.up;
  const axisTick = { fill: theme.mutedText, fontFamily: theme.fontMono, fontSize: 11 };

  const formatTimestamp = (timestamp: string) => {
    switch (timeRange) {
      case "24h":
        return format(new Date(timestamp), "HH:mm");
      case "7d":
        return format(new Date(timestamp), "MMM dd");
      case "30d":
        return format(new Date(timestamp), "MMM dd");
      case "365d":
        return format(new Date(timestamp), "MMM yyyy");
      default:
        return timestamp;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Liquidation value over time</CardTitle>
      </CardHeader>
      <CardContent>
        <TimeRangeSwitch value={timeRange} onChange={setTimeRange} />
          <div className="mt-4">
            <div>
              {isLoading ? (
                <QnSkeletonRows rows={8} height={28} />
              ) : error ? (
                <QnErrorState
                  title="Couldn't load liquidation trends"
                  error={error instanceof Error ? error : (error as { message?: string })?.message ?? error}
                  onRetry={() => refetch()}
                />
              ) : liquidationsOverTime && liquidationsOverTime.length > 0 ? (
                <ResponsiveContainer width="100%" height={350}>
                  <LineChart
                    data={liquidationsOverTime}
                    margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={theme.grid}
                      vertical={false}
                    />
                    <XAxis
                      dataKey="date"
                      tickFormatter={formatTimestamp}
                      stroke={theme.axis}
                      tick={axisTick}
                      tickMargin={10}
                    />
                    <YAxis
                      yAxisId="value"
                      tickFormatter={formatCurrency}
                      stroke={theme.axis}
                      tick={axisTick}
                      width={80}
                      tickCount={6}
                      label={{
                        value: "Total value (USD)",
                        angle: -90,
                        position: "insideLeft",
                        offset: 10,
                        style: {
                          fill: valueColor,
                          fontSize: 12,
                          fontFamily: theme.fontSans,
                        },
                      }}
                    />
                    <YAxis
                      yAxisId="profit"
                      orientation="right"
                      tickFormatter={formatCurrency}
                      stroke={theme.axis}
                      tick={axisTick}
                      width={80}
                      tickCount={6}
                      label={{
                        value: "Total profit (USD)",
                        angle: 90,
                        position: "insideRight",
                        offset: 10,
                        style: {
                          fill: profitColor,
                          fontSize: 12,
                          fontFamily: theme.fontSans,
                        },
                      }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: theme.tooltipBackground,
                        border: `1px solid ${theme.tooltipBorder}`,
                        borderRadius: 2,
                        padding: "8px 12px",
                        fontSize: 13,
                        fontFamily: theme.fontSans,
                        color: theme.text,
                      }}
                      labelStyle={{ color: theme.mutedText, fontFamily: theme.fontMono }}
                      labelFormatter={(label) =>
                        formatTimestamp(label as string)
                      }
                      formatter={(value: number, name: string) => {
                        const label =
                          name === "totalvalueusd"
                            ? "Total value"
                            : "Total profit";
                        return [formatCurrency(value), label];
                      }}
                    />
                    <Legend
                      verticalAlign="top"
                      height={36}
                      wrapperStyle={{ fontSize: 13, fontFamily: theme.fontSans }}
                      formatter={(value) =>
                        value === "totalvalueusd"
                          ? "Total value"
                          : "Total profit"
                      }
                    />
                    <Line
                      yAxisId="value"
                      type="monotone"
                      name="totalvalueusd"
                      dataKey="totalvalueusd"
                      stroke={valueColor}
                      strokeWidth={2}
                      dot={{
                        r: 3,
                        fill: valueColor,
                        strokeWidth: 2,
                        stroke: theme.background,
                      }}
                      activeDot={{
                        r: 5,
                        stroke: theme.background,
                        strokeWidth: 2,
                      }}
                    />
                    <Line
                      yAxisId="profit"
                      type="monotone"
                      name="totalprofitusd"
                      dataKey="totalprofitusd"
                      stroke={profitColor}
                      strokeWidth={2}
                      dot={{
                        r: 3,
                        fill: profitColor,
                        strokeWidth: 2,
                        stroke: theme.background,
                      }}
                      activeDot={{
                        r: 5,
                        stroke: theme.background,
                        strokeWidth: 2,
                      }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <QnEmptyState
                  title="No liquidations in this period"
                  description="Pick a longer range, such as 1y, or check that your Stream is delivering events."
                />
              )}
            </div>
          </div>
      </CardContent>
    </Card>
  );
}

export default LiquidationTrends;
