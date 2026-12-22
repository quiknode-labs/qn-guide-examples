import React from 'react';
import { Info } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Badge } from '../ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import { AssetPosition } from '../../shared/types';
import { QnEmptyState } from '../../qn-kit/react';

interface ActivePositionsTableProps {
  positions: AssetPosition[];
  formatCurrency: (value: number) => string;
}

function HeadHint({ label, hint }: { label: string; hint: string }) {
  return (
    <div className="flex items-center gap-1">
      {label}
      <Tooltip>
        <TooltipTrigger asChild>
          <button type="button" aria-label={`About ${label.toLowerCase()}`} className="cursor-help text-muted-foreground hover:text-foreground">
            <Info className="w-3.5 h-3.5" />
          </button>
        </TooltipTrigger>
        <TooltipContent className="max-w-xs normal-case tracking-normal font-sans">
          <p>{hint}</p>
        </TooltipContent>
      </Tooltip>
    </div>
  );
}

export const ActivePositionsTable: React.FC<ActivePositionsTableProps> = ({
  positions,
  formatCurrency
}) => {
  return (
    <Card className="qn-card--flush">
      <CardHeader className="qn-card__bar !pb-0">
        <CardTitle>Active positions</CardTitle>
        {positions.length > 0 && (
          <Badge variant="outline">{positions.length} positions</Badge>
        )}
        <CardDescription className="qn-card__bar-meta">clearinghouseState</CardDescription>
      </CardHeader>
      {positions.length > 0 ? (
        <div className="qn-table-wrap">
          <TooltipProvider delayDuration={300}>
          <table className="qn-table qn-table--dense min-w-[900px]">
            <thead>
              <tr>
                <th>Asset</th>
                <th>Type</th>
                <th className="is-numeric">Size</th>
                <th className="is-numeric">Entry price</th>
                <th className="is-numeric">Position value</th>
                <th className="is-numeric">PnL</th>
                <th>
                  <HeadHint label="Liquidation" hint="Price at which the position will be automatically closed to prevent further losses" />
                </th>
                <th className="is-numeric">Leverage</th>
                <th>
                  <HeadHint label="Margin" hint="Cross margin uses all available balance as collateral. Isolated margin only uses margin allocated to this position" />
                </th>
              </tr>
            </thead>
            <tbody>
              {positions.map((position) => (
                <tr key={position.id}>
                  <td className="qn-mono">{position.coin}</td>
                  <td>
                    <span className={`qn-mono text-[11px] ${position.size > 0 ? 'text-up' : 'text-down'}`}>
                      {position.size > 0 ? "LONG" : "SHORT"}
                    </span>
                  </td>
                  <td className="is-numeric qn-mono">{Math.abs(position.size).toLocaleString('en-US', {minimumFractionDigits: 0, maximumFractionDigits: 5})}</td>
                  <td className="is-numeric qn-mono text-muted-foreground">{formatCurrency(position.entry_price)}</td>
                  <td className="is-numeric qn-mono">{formatCurrency(position.position_value)}</td>
                  <td className={`is-numeric qn-mono ${position.unrealized_pnl >= 0 ? 'text-up' : 'text-down'}`}>
                    {formatCurrency(position.unrealized_pnl)}
                  </td>
                  <td className="qn-mono">
                    {position.liquidation_price ? formatCurrency(position.liquidation_price) : 'N/A'}
                  </td>
                  <td className="is-numeric qn-mono">{position.leverage_value}x</td>
                  <td>
                    <Badge variant="outline">{position.leverage_type}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </TooltipProvider>
        </div>
      ) : (
        <QnEmptyState
          bordered={false}
          title="No active positions"
          description="Open perp positions appear here once the indexer has written them. Try the demo wallet to see an active trader."
        />
      )}
    </Card>
  );
};
