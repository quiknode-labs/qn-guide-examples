import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import {
  formatCurrency,
  formatAddress,
} from "@/lib/utils";
import { useDashboardMetrics } from "@/hooks/useDashboardMetrics";
import { Skeleton } from "@/components/ui/skeleton";
import { QnEmptyState, QnErrorState, QnMetric } from "@/qn-kit/react";

export function MetricsPanel() {
  const { data, isLoading, error, refetch } = useDashboardMetrics();

  if (isLoading) {
    return (
      <div className="qn-metrics" aria-busy="true" aria-label="Loading metrics">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="qn-card qn-card--app space-y-3">
            <Skeleton className="h-3 w-[120px]" />
            <Skeleton className="h-8 w-[140px]" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <QnErrorState
        title="Couldn't load the dashboard metrics"
        error={error instanceof Error ? error : (error as { message?: string })?.message ?? error}
        onRetry={() => refetch()}
      />
    );
  }

  if (!data) return null;

  const renderParticipantsTable = (
    title: string,
    participants: Array<{
      address: string;
      count: number;
      totalvalueusd: number;
      avgliquidationusd: number;
      totalprofitusd?: number;
      avgprofitusd?: number;
      totallossusd?: number;
      avglossusd?: number;
    }>
  ) => (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {!participants?.length ? (
          <QnEmptyState
            bordered={false}
            title="No liquidations yet"
            description="Rows appear once your Stream delivers LiquidationCall events."
          />
        ) : (
        <Table className="qn-table--dense">
          <TableHeader>
            <TableRow>
              <TableHead>Address</TableHead>
              <TableHead className="is-numeric"># / size</TableHead>
              <TableHead className="is-numeric">Total value</TableHead>
              <TableHead className="is-numeric">PnL</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {participants?.map((p) => (
              <TableRow key={p.address}>
                <TableCell className="font-mono">
                  <a
                    href={`https://etherscan.io/address/${p.address}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    {formatAddress(p.address)}
                  </a>
                </TableCell>
                <TableCell className="is-numeric font-mono">
                  {p.count} / {formatCurrency(p.avgliquidationusd)}
                </TableCell>
                <TableCell className="is-numeric font-mono">
                  {formatCurrency(p.totalvalueusd)}
                </TableCell>
                <TableCell className="is-numeric font-mono">
                  <span
                    className={
                      p.totalprofitusd ? "text-up" : "text-down"
                    }
                  >
                    {formatCurrency(p.totalprofitusd || p.totallossusd || 0)}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        )}
      </CardContent>
    </Card>
  );

  const renderLargestLiquidationsTable = (
    title: string,
    liquidations: Array<{
      txhash: string;
      timestamp: Date;
      valueusd: number;
      profitusd: number;
      collateralasset: string;
      debtasset: string;
    }>
  ) => (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {!liquidations?.length ? (
          <QnEmptyState
            bordered={false}
            title="No liquidations yet"
            description="Rows appear once your Stream delivers LiquidationCall events."
          />
        ) : (
        <Table className="qn-table--dense">
          <TableHeader>
            <TableRow>
              <TableHead>Transaction</TableHead>
              <TableHead>Assets</TableHead>
              <TableHead className="is-numeric">Value</TableHead>
              <TableHead className="is-numeric">PnL</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {liquidations?.map((l) => (
              <TableRow key={l.txhash}>
                <TableCell className="font-mono">
                  <a
                    href={`https://etherscan.io/tx/${l.txhash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    {formatAddress(l.txhash)}
                  </a>
                </TableCell>
                <TableCell>
                  {l.collateralasset} → {l.debtasset}
                </TableCell>
                <TableCell className="is-numeric font-mono">
                  {formatCurrency(l.valueusd)}
                </TableCell>
                <TableCell className="is-numeric font-mono text-up">
                  {formatCurrency(l.profitusd)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        )}
      </CardContent>
    </Card>
  );

  const timeMetrics = [
    {
      title: "24h activity",
      value: data.total24h.valueUSD,
      count: data.total24h.count,
      profit: data.total24h.profitUSD,
    },
    {
      title: "7d activity",
      value: data.total7d.valueUSD,
      count: data.total7d.count,
      profit: data.total7d.profitUSD,
    },
    {
      title: "30d activity",
      value: data.total30d.valueUSD,
      count: data.total30d.count,
      profit: data.total30d.profitUSD,
    },
    {
      title: "365d activity",
      value: data.total365d.valueUSD,
      count: data.total365d.count,
      profit: data.total365d.profitUSD,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="qn-metrics">
        {timeMetrics.map((metric) => (
          <QnMetric
            key={metric.title}
            label={metric.title}
            value={formatCurrency(metric.value)}
            meta={
              <span className="flex items-center justify-between gap-2">
                <span>{metric.count} liquidations</span>
                <span className="text-up">{formatCurrency(metric.profit)} PnL</span>
              </span>
            }
          />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3 [&>*]:min-w-0">
        {renderParticipantsTable("Top liquidators", data?.topLiquidators)}
        {renderParticipantsTable(
          "Most liquidated users",
          data?.topLiquidatedUsers
        )}
        {renderLargestLiquidationsTable(
          "Largest liquidations",
          data?.largestLiquidations
        )}
      </div>
    </div>
  );
}
