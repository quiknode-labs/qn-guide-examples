"use client";

import { useState, useEffect, useMemo } from "react";
import { useWalletAccount } from "@/app/providers/WalletProvider";
import { SwapCard } from "@/components/SwapCard";
import { TokenInput } from "@/components/TokenInput";
import { WalletButton } from "@/components/WalletButton";
import { SwapButton } from "@/components/SwapButton";
import { StatusMessage } from "@/components/StatusMessage";
import { ProviderRace } from "@/components/ProviderRace";
import { VenueSplit } from "@/components/VenueSplit";
import { SimulationToggle } from "@/components/SimulationToggle";
import { SlippageControl } from "@/components/SlippageControl";
import { useTokenList } from "@/hooks/useTokenList";
import { useTokenBalances } from "@/hooks/useTokenBalances";
import { useSwap } from "@/hooks/useSwap";
import { useQuote } from "@/hooks/useQuote";
import { useTitanMeta } from "@/hooks/useTitanMeta";
import { COMMON_TOKENS } from "@/lib/tokens";
import type { Token } from "@/lib/types";
import { QnEmptyState, QnErrorState, QnSkeletonRows } from "../qn-kit/react";

const DEFAULT_FROM_TOKEN = COMMON_TOKENS[0]; // SOL
const DEFAULT_TO_TOKEN = COMMON_TOKENS[1]; // USDC

export default function Home() {
  const { address } = useWalletAccount();
  const { tokens } = useTokenList();
  const { balances, getBalance, refreshBalances, loading: balancesLoading } =
    useTokenBalances();
  const { providers, venues, info, error: metaError } = useTitanMeta();
  const { executeSwap, status, error, txSignature, estimatedOutput, reset } =
    useSwap();

  const [fromToken, setFromToken] = useState<Token | null>(DEFAULT_FROM_TOKEN);
  const [toToken, setToToken] = useState<Token | null>(DEFAULT_TO_TOKEN);
  const [amount, setAmount] = useState("");
  const [slippageBps, setSlippageBps] = useState(50);
  const [simulate, setSimulate] = useState(true);
  const [venuesOpen, setVenuesOpen] = useState(false);
  const [providersOpen, setProvidersOpen] = useState(false);

  const quoteInfo = useQuote(fromToken, toToken, amount, slippageBps, simulate);

  const handleFromTokenSelect = (token: Token) => {
    setFromToken(token);
    setAmount("");
  };

  // Tokens with a positive balance, richest first (for the "From" selector).
  const fromTokens = useMemo(() => {
    if (!address) return tokens;
    if (balancesLoading) return [];
    const balanceMap = new Map<string, number>();
    balances.forEach((b) =>
      balanceMap.set(b.mint, b.balance / Math.pow(10, b.decimals))
    );
    return tokens
      .filter((t) => (balanceMap.get(t.address) || 0) > 0)
      .map((t) => ({ token: t, balance: balanceMap.get(t.address) || 0 }))
      .sort((a, b) => b.balance - a.balance)
      .map((x) => x.token);
  }, [tokens, balances, address, balancesLoading]);

  useEffect(() => {
    if (status === "success") {
      const id = setTimeout(() => refreshBalances(), 2000);
      return () => clearTimeout(id);
    }
  }, [status, refreshBalances]);

  // Default the "From" token to the wallet's richest holding.
  useEffect(() => {
    if (!address) {
      setFromToken((current) => current ?? DEFAULT_FROM_TOKEN);
      return;
    }
    if (balancesLoading || fromTokens.length === 0) return;
    setFromToken((current) => {
      if (current && getBalance(current.address) > 0) return current;
      return fromTokens[0];
    });
  }, [address, balancesLoading, fromTokens, getBalance]);

  const fromBalance = fromToken ? getBalance(fromToken.address) : 0;
  const toBalance = toToken ? getBalance(toToken.address) : 0;
  const amountNum = parseFloat(amount) || 0;

  const hasInsufficientBalance = !!address && amountNum > fromBalance;
  const hasAmount = amountNum > 0;
  const tokensAreDifferent =
    fromToken && toToken && fromToken.address !== toToken.address;

  const canSwap =
    !!address &&
    !!fromToken &&
    !!toToken &&
    !!tokensAreDifferent &&
    hasAmount &&
    !hasInsufficientBalance &&
    (status === "idle" || status === "error") &&
    !quoteInfo.loading &&
    !!quoteInfo.winnerRoute;

  const handleSwap = async () => {
    if (!canSwap || !toToken || !quoteInfo.winnerRoute) return;
    try {
      await executeSwap(quoteInfo.winnerRoute, toToken);
    } catch (err) {
      console.error("Swap error:", err);
    }
  };

  // Retry the same inputs after a failure/denial — clears the error only.
  const handleTryAgain = () => reset();

  // Start fresh after a completed swap.
  const handleReset = () => {
    reset();
    setAmount("");
  };

  // Only these states should lock the form; error/success keep inputs editable.
  const inFlight =
    status === "building" ||
    status === "signing" ||
    status === "sending" ||
    status === "confirming";

  // Editing any swap input after an error/success returns to a clean idle state.
  useEffect(() => {
    if (status === "error" || status === "success") reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [amount, fromToken, toToken, slippageBps, simulate]);

  const activeVenueLabels = useMemo(() => {
    const stepLabels = (quoteInfo.winnerRoute?.steps ?? []).map((s) =>
      s.label.toLowerCase()
    );
    const venueLowers = venues.labels.map((v) => v.toLowerCase());
    const venueSet = new Set(venueLowers);

    return new Set(
      venues.labels.filter((_, i) => {
        const vl = venueLowers[i];
        return stepLabels.some((sl) => {
          // If this step label has an exact venue match, only accept that venue.
          if (venueSet.has(sl)) return sl === vl;
          // Otherwise fall back to prefix overlap in either direction.
          return sl.startsWith(vl) || vl.startsWith(sl);
        });
      })
    );
  }, [quoteInfo.winnerRoute, venues.labels]);

  const showQuoteDetails =
    !inFlight && hasAmount && tokensAreDifferent && quoteInfo.outAmount;

  return (
    <SwapCard>
      {/* Section head: the wallet button lives in the app header (QnAppShell headerAction). */}
      <div className="qn-section__head">
        <div>
          <h2 className="qn-section__title">Swap</h2>
          <p className="qn-section__desc">
            Solana mainnet via Quicknode
            {info && <> · protocol <span className="qn-mono">{info.protocolVersion}</span></>}
          </p>
        </div>
      </div>

      {metaError && (
        <QnErrorState title="Couldn't load Titan providers and venues" error={metaError} />
      )}

      {/* Two columns: swap form (left) · meta-aggregation (right) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        {/* Left column — swap form */}
        <div className="space-y-4 min-w-0">
      {/* Controls */}
      <section className="qn-card qn-card--app qn-card--flush" aria-label="Swap">
        <div className="p-3 flex flex-wrap items-center justify-between gap-3 border-b border-border">
          <SlippageControl slippageBps={slippageBps} onChange={setSlippageBps} />
          <SimulationToggle simulate={simulate} onChange={setSimulate} disabled={inFlight} />
        </div>

        <div className="p-3 space-y-2">
          <TokenInput
            label="From"
            token={fromToken}
            amount={amount}
            balance={address ? fromBalance : undefined}
            tokens={fromTokens}
            onTokenSelect={handleFromTokenSelect}
            onAmountChange={setAmount}
            disabled={inFlight}
          />

          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => {
                if (!inFlight) {
                  setFromToken(toToken);
                  setToToken(fromToken);
                  setAmount("");
                }
              }}
              disabled={inFlight}
              className="qn-btn qn-btn--secondary qn-btn--size-icon"
              aria-label="Reverse tokens"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
              </svg>
            </button>
          </div>

          <TokenInput
            label="To (estimated)"
            token={toToken}
            amount={status === "idle" ? quoteInfo.outAmount || "" : estimatedOutput || ""}
            balance={address ? toBalance : undefined}
            tokens={tokens}
            onTokenSelect={setToToken}
            onAmountChange={() => {}}
            disabled={inFlight}
            readOnly
          />

          {fromToken && toToken && fromToken.address === toToken.address && (
            <p className="m-0 text-[13px] text-destructive">
              Select a different token to swap to.
            </p>
          )}
        </div>

        {/* Quote loading: skeleton rows shaped like the details below */}
        {!inFlight && hasAmount && tokensAreDifferent && quoteInfo.loading && !quoteInfo.outAmount && (
          <div className="px-3 pb-3" aria-busy="true" aria-label="Fetching quote">
            <QnSkeletonRows rows={3} height={16} />
          </div>
        )}

        {/* Quote details */}
        {showQuoteDetails && (
          <dl className="m-0 mx-3 mb-3 grid gap-2 border-t border-border pt-3 text-[13px]">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Rate</dt>
              <dd className="m-0 font-mono tabular-nums text-right">
                1 {fromToken!.symbol} = {quoteInfo.exchangeRate} {toToken!.symbol}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Price impact</dt>
              <dd
                className={`m-0 font-mono tabular-nums ${
                  parseFloat(quoteInfo.priceImpactPct) > 1 ? "text-down" : "text-foreground"
                }`}
              >
                {quoteInfo.priceImpactPct ? parseFloat(quoteInfo.priceImpactPct).toFixed(4) + "%" : "—"}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Slippage</dt>
              <dd className="m-0 font-mono tabular-nums">
                {(quoteInfo.slippageBps / 100).toFixed(2)}%
              </dd>
            </div>
            {quoteInfo.mode === "price" && (
              <p className="m-0 text-muted-foreground">
                Connect a wallet for full provider routing and execution.
              </p>
            )}
          </dl>
        )}

        {quoteInfo.error && (
          <div className="px-3 pb-3">
            <QnErrorState title="No quote" error={quoteInfo.error} />
          </div>
        )}
      </section>

      <StatusMessage
        status={status}
        error={error}
        txSignature={txSignature}
        estimatedOutput={estimatedOutput}
      />

      {address ? (
        <SwapButton
          status={status}
          onClick={handleSwap}
          disabled={!canSwap}
          walletConnected={!!address}
          hasAmount={hasAmount}
          hasInsufficientBalance={hasInsufficientBalance}
        />
      ) : (
        <WalletButton />
      )}

      {status === "error" && (
        <button
          type="button"
          onClick={handleTryAgain}
          className="qn-btn qn-btn--secondary qn-btn--size-sm qn-btn--block"
        >
          Try again
        </button>
      )}
      {status === "success" && (
        <button
          type="button"
          onClick={handleReset}
          className="qn-btn qn-btn--ghost qn-btn--size-sm qn-btn--block"
        >
          Start new swap
        </button>
      )}
        </div>

        {/* Right column — meta-aggregation */}
        <div className="space-y-4 min-w-0">
          {address && hasAmount && tokensAreDifferent ? (
            <>
              <ProviderRace
                quotes={quoteInfo.quotes}
                expectedWinner={quoteInfo.expectedWinner}
                toToken={toToken!}
                latencyMs={quoteInfo.latencyMs}
                loading={quoteInfo.loading}
              />
              <VenueSplit venues={venues} route={quoteInfo.winnerRoute} />
            </>
          ) : (
            <section className="qn-card qn-card--app qn-card--flush" aria-labelledby="race-empty-title">
              <div className="qn-card__bar">
                <h2 id="race-empty-title" className="qn-card__title">Provider race</h2>
              </div>
              <QnEmptyState
                bordered={false}
                title={address ? "Enter an amount" : "Connect a wallet to compare routes"}
                description={
                  address
                    ? "Enter an amount to watch Titan's providers compete and see the route split across venues."
                    : "Preview a price without a wallet. Connect to compare providers and see the route across venues."
                }
              />
            </section>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="grid gap-2 text-[13px] text-muted-foreground">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1">
            {providers.length > 0 ? (
              <>
                <button
                  type="button"
                  onClick={() => { setProvidersOpen((v) => !v); setVenuesOpen(false); }}
                  aria-expanded={providersOpen}
                  className="flex items-center gap-1 border-0 bg-transparent p-0 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  {`${providers.length} providers`}
                  <svg
                    className={`w-3 h-3 transition-transform ${providersOpen ? "rotate-180" : ""}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {` · `}
                <button
                  type="button"
                  onClick={() => { setVenuesOpen((v) => !v); setProvidersOpen(false); }}
                  aria-expanded={venuesOpen}
                  className="flex items-center gap-1 border-0 bg-transparent p-0 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  {`${venues.labels.length} venues`}
                  <svg
                    className={`w-3 h-3 transition-transform ${venuesOpen ? "rotate-180" : ""}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
              </>
            ) : (
              "Titan Gateway"
            )}
          </span>
        </div>

        {providersOpen && providers.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-border">
            {providers.map((p) => {
              const active = quoteInfo.quotes.some((q) => q.provider === p.id);
              return (
                <span
                  key={p.id}
                  className={`qn-badge ${active ? "qn-badge--success" : "qn-badge--outline"}`}
                >
                  {p.id}
                </span>
              );
            })}
          </div>
        )}

        {venuesOpen && venues.labels.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-border">
            {[...venues.labels].sort((a, b) => a.localeCompare(b)).map((label) => {
              const active = activeVenueLabels.has(label);
              return (
                <span
                  key={label}
                  className={`qn-badge ${active ? "qn-badge--success" : "qn-badge--outline"}`}
                >
                  {label}
                </span>
              );
            })}
          </div>
        )}
      </div>
    </SwapCard>
  );
}
