import React from 'react';
import { Copy, Check, Search, Home, X, Info } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';
import { QnAlert, QnErrorState } from '../../qn-kit/react';

interface WalletHeaderProps {
  currentWallet: string;
  walletInput: string;
  setWalletInput: (value: string) => void;
  copied: boolean;
  copyToClipboard: () => void;
  isSearching: boolean;
  isDataStale: boolean;
  lastUpdate: Date | null;
  error: string | null;
  handleWalletSearch: () => void;
  handleKeyPress: (e: React.KeyboardEvent) => void;
  handleGoHome: () => void;
  isValidWalletAddress: (address: string) => boolean;
}

export const WalletHeader: React.FC<WalletHeaderProps> = ({
  currentWallet,
  walletInput,
  setWalletInput,
  copied,
  copyToClipboard,
  isSearching,
  isDataStale,
  lastUpdate,
  error,
  handleWalletSearch,
  handleKeyPress,
  handleGoHome,
  isValidWalletAddress
}) => {
  return (
    <div className="space-y-4">
      {/* Wallet bar */}
      <div className="qn-card qn-card--app !p-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Left: Wallet Address Display */}
          <div className="min-w-0">
            <div className="qn-label qn-label--muted mb-1">Tracked wallet</div>
            <div className="flex items-center gap-2 min-w-0">
              <code className="qn-mono text-sm truncate">
                {currentWallet}
              </code>
              <button
                type="button"
                onClick={copyToClipboard}
                aria-label={copied ? 'Copied' : 'Copy address'}
                className="qn-btn qn-btn--ghost qn-btn--size-icon shrink-0"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-success" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>

          {/* Right: Search Controls & Status */}
          <div className="flex flex-col lg:items-end gap-3 min-w-0">
            {/* Status */}
            <div className="flex flex-wrap items-center gap-2">
              {isSearching ? (
                <Badge variant="outline">
                  <span className="qn-dot qn-dot--idle mr-1.5" aria-hidden="true" />
                  Switching
                </Badge>
              ) : (
                <Tooltip delayDuration={300}>
                  <TooltipTrigger asChild>
                    <button type="button" className="cursor-help">
                      <Badge variant={isDataStale ? 'warning' : 'outline'}>
                        <span className={`qn-dot mr-1.5 ${isDataStale ? 'qn-dot--warning' : ''}`} aria-hidden="true" />
                        {isDataStale ? 'Stale' : 'Live · Quicknode'}
                        <Info className="w-3 h-3 ml-1.5" aria-hidden="true" />
                      </Badge>
                    </button>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs p-3">
                    <div>
                      <div className="mb-1">Data source</div>
                      <p className="mb-2 text-muted-foreground">Powered by Quicknode's Hyperliquid info endpoints</p>
                      <a
                        href="https://www.quicknode.com/docs/hyperliquid/info-endpoints"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline underline-offset-4"
                      >
                        View docs →
                      </a>
                    </div>
                  </TooltipContent>
                </Tooltip>
              )}
              {lastUpdate && (
                <span className="qn-mono text-[13px] text-muted-foreground">
                  Updated {lastUpdate.toLocaleTimeString()}
                </span>
              )}
            </div>

            {/* Search Controls */}
            <div className="flex items-center gap-2 min-w-0">
              <Button
                onClick={handleGoHome}
                variant="secondary"
                size="icon"
                aria-label="Back to start"
                className="shrink-0"
              >
                <Home className="w-4 h-4" />
              </Button>
              <div className="relative flex-1 lg:flex-none min-w-0">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" aria-hidden="true" />
                <Input
                  type="text"
                  value={walletInput}
                  onChange={(e) => setWalletInput(e.target.value)}
                  onKeyDown={handleKeyPress}
                  placeholder="Switch wallet…"
                  aria-label="Switch wallet"
                  spellCheck={false}
                  variant={walletInput.length > 0 ? (isValidWalletAddress(walletInput) ? 'success' : 'error') : 'default'}
                  className="!pl-8 !pr-8 w-full lg:w-[400px] font-mono text-[13px]"
                />
                {walletInput && (
                  <div className="absolute right-2.5 top-1/2 -translate-y-1/2" aria-hidden="true">
                    {isValidWalletAddress(walletInput) ? (
                      <Check className="w-3.5 h-3.5 text-success" />
                    ) : (
                      <X className="w-3.5 h-3.5 text-destructive" />
                    )}
                  </div>
                )}
              </div>
              <Button
                onClick={handleWalletSearch}
                disabled={isSearching || !walletInput.trim()}
                className="shrink-0"
              >
                {isSearching ? 'Searching…' : 'Track'}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <QnErrorState title="Couldn't load this wallet's data" error={error} />
      )}

      {/* Data staleness warning */}
      {isDataStale && (
        <QnAlert tone="warning" title="Data may not be up to date">
          <p>
            Last received: <span className="qn-mono">{new Date(lastUpdate?.getTime() || 0).toLocaleTimeString('en-US', {hour12: false})}</span>. The indexer may not be running: start it with <code className="qn-mono">npm run indexer</code>.
          </p>
        </QnAlert>
      )}
    </div>
  );
};
