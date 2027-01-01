import React from 'react';
import { ExternalLink } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Badge } from '../ui/badge';
import { UserVaultEquity } from '../../shared/types';
import { QnEmptyState } from '../../qn-kit/react';

interface VaultEquitiesTableProps {
  vaultEquities: UserVaultEquity[];
  formatCurrency: (value: number) => string;
}

export const VaultEquitiesTable: React.FC<VaultEquitiesTableProps> = ({
  vaultEquities,
  formatCurrency
}) => {
  return (
    <Card className="qn-card--flush">
      <CardHeader className="qn-card__bar !pb-0">
        <CardTitle>Vault equities</CardTitle>
        {vaultEquities.length > 0 && (
          <Badge variant="outline">{vaultEquities.length} vaults</Badge>
        )}
        <CardDescription className="qn-card__bar-meta">userVaultEquities</CardDescription>
      </CardHeader>
      {vaultEquities.length > 0 ? (
        <div className="qn-table-wrap">
          <table className="qn-table qn-table--dense">
            <thead>
              <tr>
                <th>Vault address</th>
                <th className="is-numeric">Equity</th>
                <th>Locked until</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {vaultEquities.map((vault) => {
                const isLocked = vault.locked_until_timestamp > Date.now();
                const unlockDate = new Date(vault.locked_until_timestamp);
                return (
                  <tr key={vault.id}>
                    <td>
                      <a
                        href={`https://app.hyperliquid.xyz/vaults/${vault.vault_address}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="qn-mono inline-flex items-center gap-1 hover:underline underline-offset-4"
                      >
                        {vault.vault_address.slice(0, 8)}...{vault.vault_address.slice(-6)}
                        <ExternalLink className="w-3 h-3 text-muted-foreground" aria-hidden="true" />
                      </a>
                    </td>
                    <td className="is-numeric qn-mono">
                      {formatCurrency(vault.equity)}
                    </td>
                    <td className="qn-mono text-muted-foreground whitespace-nowrap">
                      {unlockDate.toLocaleDateString('en-US', {month: 'short', day: 'numeric'}) + ', ' + unlockDate.toLocaleTimeString('en-US', {hour: '2-digit', minute: '2-digit', hour12: false})}
                    </td>
                    <td>
                      <Badge variant={isLocked ? 'warning' : 'success'}>
                        {isLocked ? 'Locked' : 'Unlocked'}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <QnEmptyState
          bordered={false}
          title="No vault deposits"
          description="Vault equities appear here when this wallet has deposits in a Hyperliquid vault."
        />
      )}
    </Card>
  );
};
