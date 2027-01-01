"use client";

import { useState, useEffect, useMemo } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { SwapCard } from "@/components/SwapCard";
import { TokenInput } from "@/components/TokenInput";
import { SwapButton } from "@/components/SwapButton";
import { StatusMessage } from "@/components/StatusMessage";
import { useTokenList } from "@/hooks/useTokenList";
import { useTokenBalances } from "@/hooks/useTokenBalances";
import { useSwap } from "@/hooks/useSwap";
import { useQuote } from "@/hooks/useQuote";
import type { Token } from "@/lib/types";
import { QnAlert, QnErrorState, QnSkeletonRows } from "../qn-kit/react";

const DEFAULT_FROM_TOKEN: Token = {
  address: "So11111111111111111111111111111111111111112",
  symbol: "SOL",
  name: "Solana",
  decimals: 9,
};

const DEFAULT_TO_TOKEN: Token = {
  address: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
  symbol: "USDC",
  name: "USD Coin",
  decimals: 6,
};

export default function Home() {
  // Wallet connection
  const { publicKey } = useWallet();
  const { setVisible } = useWalletModal();
  
  // Token list and balances
  const { tokens, error: tokenListError } = useTokenList();
  const { balances, getBalance, refreshBalances, loading: balancesLoading } = useTokenBalances();
  
  // Swap execution hook
  const {
    executeSwap,
    status,
    error,
    txSignature,
    estimatedOutput,
    reset,
  } = useSwap();

  // Form state
  const [fromToken, setFromToken] = useState<Token | null>(DEFAULT_FROM_TOKEN);
  const [toToken, setToToken] = useState<Token | null>(DEFAULT_TO_TOKEN);
  const [amount, setAmount] = useState("");

  // Quote hook - automatically fetches quote when amount/tokens change
  const quoteInfo = useQuote(fromToken, toToken, amount);

  // Handle token selection - clear amount when token changes
  const handleFromTokenSelect = (token: Token) => {
    setFromToken(token);
    setAmount("");
  };

  // Quotes work without a wallet. Once connected, offer only funded input tokens.
  const fromTokens = useMemo(() => {
    if (!publicKey) return tokens;
    if (balancesLoading) {
      return [];
    }

    // Create a map of token addresses to their balances (in readable format)
    const balanceMap = new Map<string, number>();
    balances.forEach((b) => {
      const readableBalance = b.balance / Math.pow(10, b.decimals);
      balanceMap.set(b.mint, readableBalance);
    });

    // Filter tokens that have balance > 0
    const tokensWithBalance = tokens
      .filter((token) => {
        const balance = balanceMap.get(token.address) || 0;
        return balance > 0;
      })
      .map((token) => ({
        token,
        balance: balanceMap.get(token.address) || 0,
      }))
      .sort((a, b) => b.balance - a.balance) // Sort by balance (highest first)
      .map((item) => item.token);

    return tokensWithBalance;
  }, [tokens, balances, publicKey, balancesLoading]);

  // Refresh balances after successful swap
  useEffect(() => {
    if (status === "success") {
      const timeoutId = setTimeout(() => refreshBalances(), 2000);
      // Cleanup: cancel timeout if component unmounts or status changes
      return () => clearTimeout(timeoutId);
    }
  }, [status, refreshBalances]);

  // Set default "from" token when balances load (only if no token is selected or selected token has no balance)
  useEffect(() => {
    if (!publicKey) {
      setFromToken((current) => current ?? DEFAULT_FROM_TOKEN);
      return;
    }

    if (balancesLoading) {
      return;
    }

    if (fromTokens.length === 0) {
      setFromToken(null);
      return;
    }

    // Only set default if no token is selected, or if selected token has no balance
    setFromToken((currentToken) => {
      // If no token selected, set default
      if (!currentToken) {
        // Prefer SOL if available in fromTokens
        const solToken = fromTokens.find(
          (token) => token.address === DEFAULT_FROM_TOKEN.address
        );
        return solToken || fromTokens[0];
      }
      
      // If token is selected, check if it has balance
      const balance = getBalance(currentToken.address);
      if (balance > 0) {
        return currentToken; // Keep current token if it has balance
      }
      
      // Selected token has no balance, set to default (prefer SOL)
      const solToken = fromTokens.find(
        (token) => token.address === DEFAULT_FROM_TOKEN.address
      );
      return solToken || fromTokens[0];
    });
  }, [publicKey, balancesLoading, fromTokens, getBalance]);

  // Calculate balances and validation states
  const fromBalance = fromToken ? getBalance(fromToken.address) : 0;
  const toBalance = toToken ? getBalance(toToken.address) : 0;
  const amountNum = parseFloat(amount) || 0;
  
  // Validation flags
  const hasInsufficientBalance = !!publicKey && amountNum > fromBalance;
  const hasAmount = amountNum > 0;
  const tokensAreDifferent =
    fromToken && toToken && fromToken.address !== toToken.address;
  
  // Can swap if all conditions are met
  const canSwap =
    publicKey &&
    fromToken &&
    toToken &&
    tokensAreDifferent &&
    hasAmount &&
    !hasInsufficientBalance &&
    status === "idle";

  const handleSwap = async () => {
    if (!canSwap || !fromToken || !toToken) return;
    try {
      await executeSwap(fromToken, toToken, amountNum);
    } catch (err) {
      console.error("Swap error:", err);
    }
  };

  const handleReset = () => {
    reset();
    setAmount("");
  };

  return (
    <SwapCard>
      <div className="qn-stack">
        <div className="qn-card__header">
          <h2 className="qn-card__title">Swap with Jupiter Ultra</h2>
          <p className="qn-card__description">
            Verified tokens only. Jupiter Ultra quotes and lands the swap; the wallet connection runs through your Quicknode endpoint.
          </p>
        </div>

        {/* Error message for invalid Jupiter API key */}
        {tokenListError && (
          <QnErrorState title="Could not load the token list" error={tokenListError} />
        )}

        {/* Warning about mainnet-beta and real funds */}
        <QnAlert tone="warning" title="Warning">
          This sample app uses Solana mainnet-beta with real funds. Please use at your own risk.
        </QnAlert>

        <div className="qn-stack qn-stack--sm">
        <TokenInput
          label="From"
          token={fromToken}
          amount={amount}
          balance={publicKey ? fromBalance : undefined}
          tokens={fromTokens}
          onTokenSelect={handleFromTokenSelect}
          onAmountChange={setAmount}
          disabled={status !== "idle"}
        />

        <div className="flex justify-center">
          <button
            type="button"
            aria-label="Switch the From and To tokens"
            onClick={() => {
              if (status === "idle") {
                // Swap tokens: use toToken as new fromToken, fromToken as new toToken
                const newFromToken = toToken;
                const newToToken = fromToken;
                
                // Only prevent swap if both tokens would be the same
                if (newFromToken && newToToken && newFromToken.address === newToToken.address) {
                  return; // Don't swap if tokens are the same
                }
                
                // Swap tokens directly - use the selected toToken as the new fromToken
                setFromToken(newFromToken);
                setToToken(newToToken);
                setAmount("");
              }
            }}
            disabled={status !== "idle"}
            className="qn-btn qn-btn--secondary qn-btn--size-icon"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
              />
            </svg>
          </button>
        </div>

        <TokenInput
          label="To"
          token={toToken}
          amount={
            status === "idle"
              ? quoteInfo.outAmount || ""
              : estimatedOutput || ""
          }
          balance={publicKey ? toBalance : undefined}
          tokens={tokens}
          onTokenSelect={setToToken}
          onAmountChange={() => {}} // Read-only
          disabled={status !== "idle"}
          readOnly
        />
        </div>

        {/* Quote Details Box - Shows when user has entered an amount */}
        {status === "idle" && hasAmount && fromToken && toToken && (
          <div className="rounded-sm border border-border bg-muted p-4">
            {/* Error: Same token selected */}
            {fromToken.address === toToken.address ? (
              <div className="text-sm text-destructive">
                Please select different tokens to swap
              </div>
            ) : quoteInfo.loading ? (
              /* Loading state */
              <div className="grid gap-2" aria-label="Fetching best route...">
                <span className="sr-only">Fetching best route...</span>
                <QnSkeletonRows rows={3} height={16} />
              </div>
            ) : quoteInfo.error ? (
              /* Error state */
              <div className="font-mono text-sm text-destructive">{quoteInfo.error}</div>
            ) : quoteInfo.outAmount ? (
              /* Success: Show quote details */
              <dl className="m-0 grid gap-2 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">Exchange rate</dt>
                  <dd className="m-0 text-right font-mono tabular-nums">
                    1 {fromToken.symbol} = {quoteInfo.exchangeRate} {toToken.symbol}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-border pt-2">
                  <dt className="text-muted-foreground">Price impact</dt>
                  <dd
                    className={`m-0 font-mono tabular-nums ${
                      parseFloat(quoteInfo.priceImpactPct) > 1
                        ? "text-down"
                        : parseFloat(quoteInfo.priceImpactPct) > 0.5
                          ? "text-warning"
                          : "text-foreground"
                    }`}
                  >
                    {parseFloat(quoteInfo.priceImpactPct).toFixed(4)}%
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">Slippage tolerance</dt>
                  <dd className="m-0 font-mono tabular-nums">
                    {(quoteInfo.slippageBps / 100).toFixed(2)}%
                  </dd>
                </div>

                {quoteInfo.routeLabels.length > 0 && (
                  <div className="grid gap-1 border-t border-border pt-2">
                    <dt className="text-muted-foreground">Route</dt>
                    <dd className="m-0">
                      {quoteInfo.routeLabels.join(" → ")}
                    </dd>
                  </div>
                )}
              </dl>
            ) : null}
          </div>
        )}

        <StatusMessage
          status={status}
          error={error}
          txSignature={txSignature}
          estimatedOutput={estimatedOutput}
        />

        <SwapButton
          status={status}
          onClick={publicKey ? handleSwap : () => setVisible(true)}
          disabled={!!publicKey && (!canSwap || quoteInfo.loading)}
          walletConnected={!!publicKey}
          hasAmount={hasAmount}
          hasInsufficientBalance={hasInsufficientBalance}
        />

        {(status === "success" || status === "error") && (
          <button
            type="button"
            onClick={handleReset}
            className="qn-btn qn-btn--ghost qn-btn--size-sm w-full"
          >
            Reset
          </button>
        )}
      </div>
    </SwapCard>
  );
}

