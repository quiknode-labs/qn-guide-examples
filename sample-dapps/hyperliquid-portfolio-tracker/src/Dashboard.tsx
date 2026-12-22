import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ClearinghouseState, AssetPosition, UserRateLimit, UserVaultEquity, SpotBalance, Delegation } from './shared/types';
import { Wallet, Activity, BarChart3, Search, Check, X } from 'lucide-react';
import { switchIndexerWallet, formatAddress } from './shared/utils';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { Card, CardContent } from './components/ui/card';
import { TooltipProvider } from './components/ui/tooltip';
import { QnSkeletonRows } from './qn-kit/react';

import { supabase } from './shared/supabase';
import { COLORS } from './shared/constants';

// Dashboard components
import { WalletHeader } from './components/dashboard/WalletHeader';
import { PortfolioMetrics } from './components/dashboard/PortfolioMetrics';
import { SpotHoldingsGrid } from './components/dashboard/SpotHoldingsGrid';
import { VaultEquitiesTable } from './components/dashboard/VaultEquitiesTable';
import { ActivePositionsTable } from './components/dashboard/ActivePositionsTable';

const Dashboard: React.FC = () => {
  const [currentWallet, setCurrentWallet] = useState<string>('');
  const [walletInput, setWalletInput] = useState<string>('');
  const [hasStarted, setHasStarted] = useState<boolean>(false);
  const [latestState, setLatestState] = useState<ClearinghouseState | null>(null);
  const [positions, setPositions] = useState<AssetPosition[]>([]);
  const [userRateLimit, setUserRateLimit] = useState<UserRateLimit | null>(null);
  const [vaultEquities, setVaultEquities] = useState<UserVaultEquity[]>([]);
  const [spotBalances, setSpotBalances] = useState<SpotBalance[]>([]);
  const [delegations, setDelegations] = useState<Delegation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [hasInitialData, setHasInitialData] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [copied, setCopied] = useState(false);


  const searchId = useRef(0);
  const isDataStale = latestState && (Date.now() - latestState.timestamp > 3000);




  const isValidWalletAddress = (address: string): boolean => {
    return /^0x[a-fA-F0-9]{40}$/.test(address);
  };

  const fetchData = useCallback(async (walletAddress: string): Promise<boolean> => {
    const id = searchId.current;
    try {
      setError(null);


      // Get latest clearinghouse state
      const { data: latestData, error: latestError } = await supabase
        .from('clearinghouse_states')
        .select('*')
        .eq('wallet_address', walletAddress)
        .order('timestamp', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (latestError && latestError.code !== 'PGRST116') throw latestError;

      // Get latest user rate limit data
      const { data: rateLimitData, error: rateLimitError } = await supabase
        .from('user_rate_limits')
        .select('*')
        .eq('user_address', walletAddress)
        .order('timestamp', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (rateLimitError && rateLimitError.code !== 'PGRST116') throw rateLimitError;


      // Get vault equities data
      const { data: vaultData, error: vaultEquitiesError } = await supabase
        .from('user_vault_equities')
        .select('*')
        .eq('user_address', walletAddress)
        .order('timestamp', { ascending: false });

      if (vaultEquitiesError && vaultEquitiesError.code !== 'PGRST116') throw vaultEquitiesError;

      // Get positions directly by wallet address (like other stable data types)
      const { data: positionsData, error: positionsError } = await supabase
        .from('asset_positions')
        .select('*')
        .eq('wallet_address', walletAddress)
        .order('timestamp', { ascending: false });

      if (positionsError && positionsError.code !== 'PGRST116') throw positionsError;

      // Get latest spot balances data
      const { data: spotBalancesData, error: spotBalancesError } = await supabase
        .from('spot_balances')
        .select('*')
        .eq('user_address', walletAddress)
        .order('timestamp', { ascending: false })
        .limit(50);

      if (spotBalancesError && spotBalancesError.code !== 'PGRST116') throw spotBalancesError;

      // Get delegations data
      const { data: delegationsData, error: delegationsError } = await supabase
        .from('delegations')
        .select('*')
        .eq('user_address', walletAddress)
        .order('timestamp', { ascending: false });

      if (delegationsError && delegationsError.code !== 'PGRST116') throw delegationsError;

      // Check if we got actual data from the indexer (trading data OR vault data OR spot balances)
      const hasRealData = latestData !== null || rateLimitData !== null || (vaultData && vaultData.length > 0) || (spotBalancesData && spotBalancesData.length > 0);


      if (id !== searchId.current) return false;
      // Update all data directly since database now guarantees uniqueness
      if (latestData) {
        setLatestState(latestData);
      }

      if (rateLimitData) {
        setUserRateLimit(rateLimitData);
      }

      if (positionsData) {
        setPositions(positionsData);
      }

      if (vaultData !== null) {
        setVaultEquities(vaultData);
      }

      if (spotBalancesData !== null) {
        setSpotBalances(spotBalancesData);
      }

      if (delegationsData !== null) {
        setDelegations(delegationsData);
      }

      // Always update timestamp for freshness indicator
      setLastUpdate(new Date());

      return hasRealData || false;

    } catch (err: unknown) {
      if (id !== searchId.current) return false;
      setError(err instanceof Error ? err.message : 'An error occurred');
      return false;
    } finally {
      if (id === searchId.current) setIsLoading(false);
      // Don't set isSearching to false here, let the polling control it
    }
  }, []);

  const handleWalletSearch = async () => {
    if (!walletInput.trim()) return;

    const address = walletInput.trim();
    if (!isValidWalletAddress(address)) {
      setError('Invalid wallet address format');
      return;
    }

    const id = ++searchId.current;
    // Clear ALL old data immediately when switching wallets for clean separation
    setLatestState(null);
    setPositions([]);
    setUserRateLimit(null);
    setVaultEquities([]);
    setSpotBalances([]);
    setDelegations([]);
    setError(null);
    setLastUpdate(null);



    // Set loading states for wallet switch
    setIsSearching(true);
    setCurrentWallet(address);
    setHasStarted(true);
    setHasInitialData(false); // Reset initial data flag for new search

    // Save wallet to localStorage for persistence across refreshes
    localStorage.setItem('currentWallet', address);

    try {
      // Signal the indexer to switch to the new wallet
      await switchIndexerWallet(address);

      // Wait longer for indexer to collect real data for new wallet
      // Poll every 3 seconds for up to 30 seconds to get actual data
      let attempts = 0;
      const maxAttempts = 10; // 30 seconds total

      const pollForData = async () => {
        if (id !== searchId.current) return;
        attempts++;
        const hasAnyData = await fetchData(address);
        if (id !== searchId.current) return;

        // If no real data yet and haven't exceeded max attempts, try again
        if (!hasAnyData && attempts < maxAttempts) {
          setTimeout(pollForData, 3000);
        } else {
          // Found data or reached max attempts, show dashboard
          setHasInitialData(true);
          setIsSearching(false);
        }
      };

      // Start polling after initial delay
      setTimeout(pollForData, 3000);

    } catch (error) {
      if (id !== searchId.current) return;
      setError('Failed to switch wallet. Please try again.');
      setIsSearching(false);
      setHasInitialData(true);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleWalletSearch();
    }
  };

  const handleGoHome = () => {
    searchId.current++;
    setHasStarted(false);
    setCurrentWallet('');
    setWalletInput('');
    setLatestState(null);
    setPositions([]);
    setUserRateLimit(null);
    setVaultEquities([]);
    setSpotBalances([]);
    setDelegations([]);
    setError(null);
    setHasInitialData(false);
    setIsSearching(false);
    setLastUpdate(null);


    localStorage.removeItem('currentWallet');
  };

  useEffect(() => {
    const savedWallet = localStorage.getItem('currentWallet');
    if (savedWallet && isValidWalletAddress(savedWallet)) {
      setCurrentWallet(savedWallet);
      setWalletInput(savedWallet);
      setHasStarted(true);
      // Start fetching data immediately for saved wallet
      const id = searchId.current;
      fetchData(savedWallet).then(() => {
        if (id === searchId.current) setHasInitialData(true);
      });
    }
    return () => { searchId.current++; };
  }, [fetchData]);

  useEffect(() => {
    // Only start auto-refresh if we have a wallet, have started, and have initial data
    if (currentWallet && hasStarted && hasInitialData) {
      let cancelled = false;
      const refresh = async () => {
        if (!document.hidden) await fetchData(currentWallet);
        if (!cancelled) timer = window.setTimeout(refresh, 1000);
      };
      let timer = window.setTimeout(refresh, 1000);
      return () => {
        cancelled = true;
        window.clearTimeout(timer);
      };
    }
  }, [currentWallet, hasStarted, hasInitialData, fetchData]);

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(currentWallet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      // Silently handle copy errors
    }
  };




  if (!hasStarted) {
    return (
      <TooltipProvider>
        <div className="mx-auto max-w-3xl space-y-6">
          {/* Search */}
          <Card>
            <CardContent className="!mt-0 space-y-4">
              <div>
                <h2 className="text-[22px] leading-tight">Track a portfolio</h2>
                <p className="mt-1 text-muted-foreground">Enter a Hyperliquid wallet address to view live positions, vaults and balances.</p>
              </div>

              <div className="qn-field">
                <label className="qn-field__label" htmlFor="wallet-address">Wallet address</label>
                <div className="flex gap-2">
                  <div className="relative flex-1 min-w-0">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" aria-hidden="true" />
                    <Input
                      id="wallet-address"
                      type="text"
                      value={walletInput}
                      onChange={(e) => setWalletInput(e.target.value)}
                      onKeyDown={handleKeyPress}
                      placeholder="0x…"
                      variant={walletInput.length > 0 ? (isValidWalletAddress(walletInput) ? 'success' : 'error') : 'default'}
                      className="!pl-9 !pr-9 font-mono"
                      spellCheck={false}
                    />
                    {walletInput && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2" aria-hidden="true">
                        {isValidWalletAddress(walletInput) ? (
                          <Check className="w-4 h-4 text-success" />
                        ) : (
                          <X className="w-4 h-4 text-destructive" />
                        )}
                      </div>
                    )}
                  </div>
                  <Button
                    onClick={handleWalletSearch}
                    disabled={isSearching || !walletInput.trim() || !isValidWalletAddress(walletInput)}
                  >
                    {isSearching ? 'Searching…' : 'Track wallet'}
                  </Button>
                </div>
                {error ? (
                  <p className="qn-field__error">{error}</p>
                ) : (
                  <p className="qn-field__hint">A 0x address, 42 characters.</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={(e) => {
                    e.preventDefault();
                    setWalletInput('0x727956612a8700627451204a3ae26268bd1a1525');
                  }}
                >
                  Try demo wallet
                </Button>
                <span className="text-[13px] text-muted-foreground">Fills in a public, active Hyperliquid address.</span>
              </div>
            </CardContent>
          </Card>

          {/* What the tracker shows */}
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { icon: Activity, title: 'Live position tracking', text: 'Every open perp position with size, entry, profit and loss, and liquidation price.' },
              { icon: BarChart3, title: 'Portfolio analytics', text: 'Account value, cumulative volume, unrealized profit and loss, and staked HYPE.' },
              { icon: Wallet, title: 'Vault management', text: 'Vault equities with their lock-up dates and status.' },
            ].map(({ icon: Icon, title, text }) => (
              <Card key={title}>
                <CardContent className="!mt-0 space-y-2">
                  <Icon className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                  <h3 className="text-base">{title}</h3>
                  <p className="text-sm text-muted-foreground">{text}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </TooltipProvider>
    );
  }

  if (isLoading || (hasStarted && !hasInitialData)) {
    return (
      <Card className="mx-auto max-w-3xl">
        <CardContent className="!mt-0 space-y-4" aria-live="polite">
          <div>
            <h2 className="text-base">Loading trading data</h2>
            <p className="text-sm text-muted-foreground">
              Fetching data for <span className="qn-mono">{currentWallet ? formatAddress(currentWallet) : 'wallet'}</span>. The indexer writes it to Supabase; this can take up to 30 seconds.
            </p>
          </div>
          <QnSkeletonRows rows={5} />
        </CardContent>
      </Card>
    );
  }

  if (isSearching && hasInitialData) {
    return (
      <Card className="mx-auto max-w-3xl">
        <CardContent className="!mt-0 space-y-4" aria-live="polite">
          <div>
            <h2 className="text-base">Switching wallet</h2>
            <p className="text-sm text-muted-foreground">
              Setting up monitoring and fetching trading data for <span className="qn-mono text-foreground">{formatAddress(currentWallet)}</span>.
            </p>
          </div>
          <p className="flex items-center gap-2 text-[13px] text-muted-foreground">
            <span className="qn-dot" aria-hidden="true" />
            Indexer processing wallet data
          </p>
          <QnSkeletonRows rows={4} />
        </CardContent>
      </Card>
    );
  }

  const displayState = latestState || {
    account_value: 0,
    withdrawable: 0,
    total_margin_used: 0,
    total_ntl_pos: 0,
    cross_total_margin_used: 0,
    cross_account_value: 0,
    total_raw_usd: 0,
    timestamp: Date.now()
  };

  // Calculate values after displayState is defined
  const totalUnrealizedPnl = positions.reduce((sum, pos) => sum + pos.unrealized_pnl, 0);

  // Total Account (Perp) Value
  const totalAccountValue = displayState.account_value;

  return (
    <TooltipProvider>
      <div className="space-y-6">
        <WalletHeader
          currentWallet={currentWallet}
          walletInput={walletInput}
          setWalletInput={setWalletInput}
          copied={copied}
          copyToClipboard={copyToClipboard}
          isSearching={isSearching}
          isDataStale={isDataStale || false}
          lastUpdate={lastUpdate}
          error={error}
          handleWalletSearch={handleWalletSearch}
          handleKeyPress={handleKeyPress}
          handleGoHome={handleGoHome}
          isValidWalletAddress={isValidWalletAddress}
        />

        <PortfolioMetrics
          totalAccountValue={totalAccountValue}
          totalUnrealizedPnl={totalUnrealizedPnl}
          userRateLimit={userRateLimit}
          vaultEquities={vaultEquities}
          delegations={delegations}
          formatCurrency={formatCurrency}
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SpotHoldingsGrid
            spotBalances={spotBalances}
            formatCurrency={formatCurrency}
            COLORS={COLORS}
          />

          <VaultEquitiesTable
            vaultEquities={vaultEquities}
            formatCurrency={formatCurrency}
          />
        </div>

        <ActivePositionsTable
          positions={positions}
          formatCurrency={formatCurrency}
        />
      </div>
    </TooltipProvider>
  );
};

export default Dashboard;
