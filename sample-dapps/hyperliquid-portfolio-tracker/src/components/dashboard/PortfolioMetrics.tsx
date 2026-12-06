import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/card';
import { QnMetric } from '../../qn-kit/react';

import { UserRateLimit, UserVaultEquity, Delegation } from '../../shared/types';

interface PortfolioMetricsProps {
  totalAccountValue: number;
  totalUnrealizedPnl: number;
  userRateLimit: UserRateLimit | null;
  vaultEquities: UserVaultEquity[];
  delegations: Delegation[];
  formatCurrency: (value: number) => string;
}

export const PortfolioMetrics: React.FC<PortfolioMetricsProps> = ({
  totalAccountValue,
  totalUnrealizedPnl,
  userRateLimit,
  vaultEquities,
  delegations,
  formatCurrency
}) => {
  const totalStaked = delegations.reduce((sum, delegation) => sum + delegation.amount, 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Portfolio overview</CardTitle>
        <CardDescription>
          From <code className="qn-mono">clearinghouseState</code>, <code className="qn-mono">userRateLimit</code>, <code className="qn-mono">userVaultEquities</code> and <code className="qn-mono">delegations</code>.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="qn-metrics">
          <QnMetric label="Perp account value" value={formatCurrency(totalAccountValue)} />
          <QnMetric
            label="Cumulative perp volume"
            value={userRateLimit ? formatCurrency(userRateLimit.cum_vlm) : '—'}
            meta={userRateLimit ? undefined : 'No volume data'}
          />
          <QnMetric
            label="Unrealized PnL"
            value={<span className={totalUnrealizedPnl >= 0 ? 'text-up' : 'text-down'}>{formatCurrency(totalUnrealizedPnl)}</span>}
          />
          <QnMetric label="Total vault value" value={formatCurrency(vaultEquities.reduce((sum, vault) => sum + vault.equity, 0))} />
          <QnMetric label="Total staked amount" value={totalStaked} unit="HYPE" />
        </div>
      </CardContent>
    </Card>
  );
};
