import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Badge } from '../ui/badge';
import { SpotBalance } from '../../shared/types';
import { QnEmptyState } from '../../qn-kit/react';

interface SpotHoldingsGridProps {
  spotBalances: SpotBalance[];
  formatCurrency: (value: number) => string;
  COLORS: string[];
}

export const SpotHoldingsGrid: React.FC<SpotHoldingsGridProps> = ({
  spotBalances,
  formatCurrency,
  COLORS
}) => {
  return (
    <Card className="qn-card--flush">
      <CardHeader className="qn-card__bar !pb-0">
        <CardTitle>Spot holdings</CardTitle>
        {spotBalances.length > 0 && (
          <Badge variant="outline">{spotBalances.length} assets</Badge>
        )}
        <CardDescription className="qn-card__bar-meta">spotClearinghouseState</CardDescription>
      </CardHeader>
      {spotBalances.length > 0 ? (
        <div className="qn-table-wrap">
          <table className="qn-table qn-table--dense">
            <thead>
              <tr>
                <th>Asset</th>
                <th className="is-numeric">Balance</th>
                <th className="is-numeric">Cost basis</th>
              </tr>
            </thead>
            <tbody>
              {spotBalances.sort((a, b) => a.token - b.token).map((balance, index) => (
                <tr key={`${balance.coin}-${balance.token}`}>
                  <td>
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-sm shrink-0"
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                        aria-hidden="true"
                      />
                      <span className="qn-mono">{balance.coin}</span>
                    </div>
                  </td>
                  <td className="is-numeric qn-mono">
                    {balance.total.toLocaleString('en-US', {minimumFractionDigits: 3, maximumFractionDigits: 3})} {balance.coin}
                  </td>
                  <td className="is-numeric qn-mono">
                    {balance.entry_ntl !== 0 ? (
                      <span className={balance.entry_ntl >= 0 ? 'text-up' : 'text-down'}>
                        {formatCurrency(balance.entry_ntl)}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <QnEmptyState
          bordered={false}
          title="No spot balance data available"
          description={<>Spot balances appear once the indexer has written them for this wallet. Keep <code className="qn-mono">npm run indexer</code> running.</>}
        />
      )}
    </Card>
  );
};
