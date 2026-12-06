"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { RiskProfile, OptimizedStrategy } from "@/types/strategy";
import type { DetailedPool } from "@/types/pool";
import { generateOptimizedStrategy } from "@/lib/optimizer";
import { formatCurrency, formatPercentage } from "@/lib/utils";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { ArrowLeft, Zap } from "lucide-react";
import { QnErrorState, QnMetric } from "../../qn-kit/react";
import { useQnChartTheme } from "../../qn-kit/adapters/chart";

interface StrategyResultsProps {
  riskProfile: RiskProfile;
  onBack: () => void;
  poolData: DetailedPool[];
}

export function StrategyResults({
  riskProfile,
  onBack,
  poolData,
}: StrategyResultsProps) {
  const [strategy, setStrategy] = useState<OptimizedStrategy | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const chart = useQnChartTheme();

  useEffect(() => {
    const generateStrategy = async () => {
      setLoading(true);
      setError(null);

      await new Promise((resolve) => setTimeout(resolve, 1500));

      try {
        const optimizedStrategy = await generateOptimizedStrategy(
          riskProfile,
          poolData
        );
        setStrategy(optimizedStrategy);
      } catch (error) {
        console.error("Failed to generate strategy:", error);
        // Show the error as returned (for example "Claude AI not configured"), so readers can act on it.
        setError(error instanceof Error ? error.message : String(error));
      } finally {
        setLoading(false);
      }
    };

    generateStrategy();
  }, [riskProfile, poolData]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto w-full">
        <Card>
          <CardContent className="p-8">
            <div className="space-y-4" aria-busy="true">
              <h3 className="text-base">Claude is optimizing your strategy…</h3>
              <p className="text-sm text-muted-foreground">
                {`Analyzing your risk profile against ${poolData.length} real-time pools`}
              </p>
              <Progress value={75} className="w-full max-w-md" aria-label="Optimizing" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
                <span className="qn-skeleton h-20" />
                <span className="qn-skeleton h-20" />
                <span className="qn-skeleton h-20" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto w-full space-y-4">
        <QnErrorState
          title="Optimization failed"
          error={error}
          onRetry={() => window.location.reload()}
        />
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="w-4 h-4" />
          Back to pools
        </Button>
      </div>
    );
  }

  if (!strategy) return null;

  // Series colours come from the kit's chart tokens, re-read when the theme changes.
  const pieData = strategy.recommendations.map((rec, index) => ({
    name: rec.pool.symbol,
    value: rec.allocation,
    color: chart.series[index % chart.series.length],
  }));

  const riskScoreTone =
    strategy.portfolioMetrics.riskScore < 30
      ? "text-up"
      : strategy.portfolioMetrics.riskScore < 70
      ? "text-warning"
      : "text-down";

  return (
    <section className="qn-section">
      <div className="qn-section__head">
        <div>
          <h2 className="qn-section__title">Your AI-optimized strategy</h2>
          <p className="qn-section__desc">
            Claude AI recommendations based on analysis of {poolData.length} pools
          </p>
        </div>
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="w-4 h-4" />
          Back to pools
        </Button>
      </div>

      {/* Portfolio Overview */}
      <div className="qn-metrics">
        <QnMetric
          label="Expected APR"
          value={<span className="text-up">{formatPercentage(strategy.portfolioMetrics.expectedAPR)}</span>}
          meta="Weighted average across all positions"
        />
        <QnMetric
          label="Risk score"
          value={<span className={riskScoreTone}>{strategy.portfolioMetrics.riskScore}</span>}
          unit="/100"
          meta={`${
            strategy.portfolioMetrics.riskScore < 30
              ? "Conservative"
              : strategy.portfolioMetrics.riskScore < 70
              ? "Moderate"
              : "Aggressive"
          } risk level`}
        />
        <QnMetric
          label="Diversification"
          value={strategy.portfolioMetrics.diversificationScore}
          unit="/100"
          meta={`Spread across ${strategy.recommendations.length} pools`}
        />
      </div>

      {/* Allocation Chart and Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Portfolio allocation</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  fill={chart.series[0]}
                  stroke={chart.background}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}%`}
                  labelLine={{ stroke: chart.axis }}
                  style={{ fontFamily: chart.fontMono, fontSize: 11 }}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: chart.tooltipBackground,
                    border: `1px solid ${chart.tooltipBorder}`,
                    borderRadius: 2,
                    fontFamily: chart.fontSans,
                    fontSize: 13,
                  }}
                  itemStyle={{ color: chart.text }}
                  labelStyle={{ color: chart.mutedText }}
                  formatter={(value) => [`${value}%`, "Allocation"]}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Investment breakdown</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {strategy.recommendations.map((rec, index) => (
              <div
                key={rec.pool.address}
                className="flex items-center justify-between gap-3 p-3 border rounded-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-2 h-2 rounded-sm flex-shrink-0"
                    style={{ backgroundColor: pieData[index].color }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="truncate">{rec.pool.symbol}</div>
                    <div className="font-mono tabular-nums text-[13px] text-muted-foreground">
                      {formatPercentage(rec.expectedReturn)} APR
                    </div>
                  </div>
                </div>
                <div className="text-right font-mono tabular-nums">
                  <div>{rec.allocation}%</div>
                  <div className="text-[13px] text-muted-foreground">
                    {formatCurrency(
                      (riskProfile.investmentAmount * rec.allocation) / 100
                    )}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Detailed Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle>Recommended pools</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {strategy.recommendations.map((rec) => (
              <div key={rec.pool.address} className="border rounded-sm p-4 sm:p-6">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="min-w-0">
                    <h4 className="text-base truncate">{rec.pool.symbol}</h4>
                    <p className="text-[13px] text-muted-foreground">
                      {rec.pool.tokens.token0.symbol} /{" "}
                      {rec.pool.tokens.token1.symbol}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="font-mono tabular-nums text-[22px] text-up">
                      {formatPercentage(rec.expectedReturn)}
                    </div>
                    <div className="qn-label qn-label--muted">Expected APR</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div>
                    <p className="qn-label qn-label--muted">Allocation</p>
                    <p className="font-mono tabular-nums">{rec.allocation}%</p>
                  </div>
                  <div>
                    <p className="qn-label qn-label--muted">Investment</p>
                    <p className="font-mono tabular-nums">
                      {formatCurrency(
                        (riskProfile.investmentAmount * rec.allocation) / 100
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="qn-label qn-label--muted">TVL</p>
                    <p className="font-mono tabular-nums">
                      {formatCurrency(rec.pool.liquidity.tvl)}
                    </p>
                  </div>
                  <div>
                    <p className="qn-label qn-label--muted">Risk score</p>
                    <p className="font-mono tabular-nums">{rec.riskScore}/100</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <h5 className="text-sm">Why this pool?</h5>
                  <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
                    {rec.reasoning.map((reason, index) => (
                      <li key={index}>{reason}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Implementation Guide */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-4 h-4" />
            Implementation guide
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-4 bg-muted rounded-sm">
              <h4 className="text-sm mb-2">Next steps</h4>
              <ol className="list-decimal list-inside space-y-2 text-sm">
                <li>Connect your wallet to Aerodrome Finance</li>
                <li>Ensure you have the required tokens for each pool</li>
                <li>
                  Add liquidity to each recommended pool in the suggested
                  proportions
                </li>
                <li>Monitor your positions and rebalance regularly</li>
              </ol>
            </div>

            <div className="p-4 bg-warning-subtle rounded-sm">
              <h4 className="text-sm mb-2">Important considerations</h4>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>
                  These are just for educational purposes. Always DYOR before
                  investing
                </li>
                <li>
                  DeFi investments carry smart contract and impermanent loss
                  risks
                </li>
                <li>
                  APRs are estimates based on current conditions and may change
                </li>
                <li>Consider gas fees when implementing smaller allocations</li>
                <li>Monitor pool performance and adjust strategy as needed</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
