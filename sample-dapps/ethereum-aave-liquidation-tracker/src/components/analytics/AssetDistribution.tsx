import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TimeRangeSwitch } from "./TimeRangeSwitch";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import { useAssetDistribution } from "@/hooks/useAssetDistribution";
import { formatNumber } from "@/lib/utils";
import { useQnChartTheme } from "@/qn-kit/adapters/chart";
import { QnEmptyState, QnErrorState, QnSkeletonRows } from "@/qn-kit/react";

export function AssetDistribution() {
  const [timeRange, setTimeRange] = useState<"24h" | "7d" | "30d" | "365d">(
    "365d"
  );
  const {
    data: { topCollateralAssets, topDebtAssets } = {},
    isLoading,
    error,
    refetch,
  } = useAssetDistribution(timeRange);
  // Series colours from the kit tokens (--qn-chart-1…5), re-read when the theme toggles.
  const theme = useQnChartTheme();
  const COLORS = theme.series;

  interface Asset {
    symbol: string;
    totalvalueusd: number;
    percentageoftotal: number;
  }

  const formatData = (data: Asset[]) =>
    data?.map((item) => ({
      symbol: item.symbol,
      value: item.totalvalueusd,
      percentage: item.percentageoftotal,
    }));

  const renderDistributionChart = (
    title: string,
    data: typeof topCollateralAssets
  ) => (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <QnSkeletonRows rows={6} height={28} />
        ) : data && data.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={formatData(data)}
                dataKey="value"
                nameKey="symbol"
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={80}
                label={({ symbol, percentage }) =>
                  `${symbol} (${percentage.toFixed(1)}%)`
                }
                labelLine={{ stroke: theme.axis }}
                style={{ fontFamily: theme.fontMono, fontSize: 11 }}
              >
                {data?.map((_: Asset, index: number) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                    stroke={theme.background}
                  />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number) => `$${formatNumber(value, 2)}`}
                labelFormatter={(label) => `Asset: ${label}`}
                contentStyle={{
                  backgroundColor: theme.tooltipBackground,
                  border: `1px solid ${theme.tooltipBorder}`,
                  borderRadius: 2,
                  fontSize: 13,
                  fontFamily: theme.fontSans,
                }}
                itemStyle={{ color: theme.text }}
              />
              <Legend wrapperStyle={{ fontSize: 13, fontFamily: theme.fontSans, color: theme.text }} />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <QnEmptyState
            bordered={false}
            title="No liquidations in this period"
            description="Pick a longer range, such as 1y."
          />
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-4">
      <div className="qn-section__head">
        <div>
          <h2 className="qn-section__title">Asset distribution</h2>
          <p className="qn-section__desc">Share of liquidated value by collateral and debt asset</p>
        </div>
        <TimeRangeSwitch value={timeRange} onChange={setTimeRange} />
      </div>
      {error ? (
        <QnErrorState
          title="Couldn't load the asset distribution"
          error={error instanceof Error ? error : (error as { message?: string })?.message ?? error}
          onRetry={() => refetch()}
        />
      ) : (
      <div className="grid gap-4 md:grid-cols-2">
        {renderDistributionChart(
          "Collateral asset distribution",
          topCollateralAssets
        )}
        {renderDistributionChart("Debt asset distribution", topDebtAssets)}
      </div>
      )}
    </div>
  );
}
