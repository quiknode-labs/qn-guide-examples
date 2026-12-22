"use client";

import { useEffect, useMemo } from "react";
import type { Token, SupportedChainId, SwapQuote } from "@/types";
import { APP_CONFIG } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  ArrowRight,
  Loader2,
  TrendingUp,
  Shield,
  Zap,
} from "lucide-react";
import { useSendCalls, useAccount, useWaitForCallsStatus } from "wagmi";
import { useSwapQuotes } from "@/hooks/use-swap-quotes";
import { useSwapBuilder } from "@/hooks/use-swap-builder";
import {
  getTokenSymbolFromAddress,
  getTokenLogoFromAddress,
} from "@/lib/token-config";
import { formatTokenAmount, formatUsdValue, getTokenLogoUrl } from "@/lib/utils";
import { QnAlert } from "@/qn-kit/react";
import { Badge } from "@/components/ui/badge";


interface SwapConfigurationProps {
  selectedTokens: string[];
  tokens: Token[];
  outcomeToken: string;
  onExecute: (txHash?: string, isAtomic?: boolean) => void;
  onBack: () => void;
  executing: boolean;
  atomicSupported: boolean;
  chainId: SupportedChainId;
}

export default function SwapConfiguration({
  selectedTokens,
  tokens,
  outcomeToken,
  onExecute,
  onBack,
  executing,
  atomicSupported,
  chainId,
}: SwapConfigurationProps) {
  const { address } = useAccount();
  const { quotes, loading: quotesLoading, error: quoteError, fetchQuotes } = useSwapQuotes();
  const {
    sendCalls,
    data: callsId,
    isPending: sendingCalls,
    error: sendCallsError,
  } = useSendCalls();
  const {
    buildSwapCalls,
    loading: buildingCalls,
    error: buildError,
  } = useSwapBuilder();

  // Monitor batch transaction status using wagmi
  const callsIdString = typeof callsId === "string" ? callsId : callsId?.id;
  const {
    data: callsStatus,
    isLoading: isWaitingForCalls,
    isError: callsError,
  } = useWaitForCallsStatus({
    id: callsIdString,
  });

  // Memoize selected tokens data to prevent unnecessary recalculations
  const selectedTokensData = useMemo(() => 
    tokens.filter((token) => selectedTokens.includes(token.contract_address)),
    [tokens, selectedTokens]
  );

  // Stable dependencies for quote fetching
  const stableTokensKey = useMemo(() => 
    [...selectedTokens].sort().join(','),
    [selectedTokens]
  );

  const stableBalancesKey = useMemo(() => 
    selectedTokensData.map(t => `${t.contract_address}:${t.balance}`).sort().join(','),
    [selectedTokensData]
  );

  useEffect(() => {
    if (outcomeToken && selectedTokens.length > 0) {
      fetchQuotes(selectedTokens, tokens, outcomeToken, chainId);
    }
  }, [stableTokensKey, stableBalancesKey, outcomeToken, chainId, fetchQuotes, selectedTokens, tokens]);



  // Memoize expensive calculations
  const totalInputValue = useMemo(() => 
    selectedTokensData.reduce((sum, token) => sum + token.quote, 0),
    [selectedTokensData]
  );

  const totalOutputValue = useMemo(() => 
    Object.values(quotes).reduce(
      (sum: number, quote: SwapQuote) => sum + (quote.output?.amount || 0),
      0
    ),
    [quotes]
  );

  const totalOutputValueUsd = useMemo(() => 
    Object.values(quotes).reduce(
      (sum: number, quote: SwapQuote) => sum + (quote.output?.value_usd || 0),
      0
    ),
    [quotes]
  );

  const hasAllQuotes = !quotesLoading && selectedTokens.length > 0 &&
    selectedTokens.every(token => quotes[token]?.route_found)

  const handleExecuteSwap = async () => {
    if (!address) {
      alert("Wallet not connected");
      return;
    }

    // Prevent multiple executions
    if (!hasAllQuotes || buildingCalls || sendingCalls) {
      return;
    }

    try {
      // Build transaction calls for batch execution using real API
      const calls = await buildSwapCalls(
        selectedTokens,
        tokens,
        outcomeToken,
        chainId,
        address
      );

      if (calls.length === 0) {
        throw new Error("No valid swap calls could be built");
      }

      // Execute batch transaction using MetaMask EIP-7702, with fallback for non-supporting wallets
      sendCalls({ calls, experimental_fallback: true });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
      console.error("❌ Error executing swap:", error);
      alert(`Failed to execute swap: ${errorMessage}`);
    }
  };

  // Monitor batch transaction status
  useEffect(() => {
    if (callsStatus) {

      if (callsStatus?.status === "success") {
        
        // Extract the actual transaction hash from receipts for EIP-7702 transactions
        let actualTxHash = callsIdString; // fallback to callsId
        
        if (callsStatus.receipts && callsStatus.receipts.length > 0) {
          // For EIP-7702 batch transactions, use the first receipt's transaction hash
          actualTxHash = callsStatus.receipts[0].transactionHash;
        } else if (atomicSupported) {
          console.warn("⚠️ EIP-7702 transaction confirmed but no receipts found, using callsId for explorer link");
        }
        
        onExecute(actualTxHash, atomicSupported);
      } else if (callsStatus?.status === "pending") {
      } else {
        console.error("❌ Batch transaction failed or reverted:", callsStatus);
        alert("Batch transaction failed. Please try again.");
      }
    }

    if (callsError) {
      console.error("❌ Error waiting for batch transaction:", callsError);
      alert("Error monitoring transaction. Please check your wallet.");
    }
  }, [callsStatus, callsError, callsIdString, onExecute, atomicSupported]);

  if (executing || sendingCalls || isWaitingForCalls) {
    return (
      <div className="mx-auto w-full max-w-2xl">
        <Card>
          <div className="grid justify-items-center gap-2 py-6 text-center">
            <Loader2 className="mb-2 h-8 w-8 animate-spin text-muted-foreground" strokeWidth={1.5} aria-hidden="true" />
            <h2 className="qn-section__title">Executing swap</h2>
            <p className="text-sm text-muted-foreground">
              {sendingCalls
                ? "Please confirm the batch transaction in your wallet..."
                : isWaitingForCalls
                ? "Waiting for the batch transaction to be confirmed onchain..."
                : "Processing batch transaction..."}
            </p>
          </div>

          {(sendCallsError || buildError || callsError) && (
            <QnAlert tone="destructive" title="The transaction failed">
              <p className="qn-mono">
                {sendCallsError?.message ||
                  buildError ||
                  (callsError ? "Transaction monitoring error" : "")}
              </p>
            </QnAlert>
          )}
        </Card>
      </div>
    );
  }

  const outcomeSymbol = getTokenSymbolFromAddress(outcomeToken, chainId);

  return (
    <div className="grid gap-6">
      <div className="flex items-center gap-4">
        <Button variant="secondary" onClick={onBack}>
          <ArrowLeft />
          Back
        </Button>
        <h2 className="qn-section__title">Review your swap</h2>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-5">
        <div className="grid gap-6 lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle>Swap details</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="border-t border-border">
                {selectedTokensData.map((token) => {
                  const quote = quotes[token.contract_address];
                  return (
                    <li
                      key={token.contract_address}
                      className="flex min-w-0 items-center justify-between gap-3 border-b border-border py-3"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <img
                          src={getTokenLogoUrl(token, chainId)}
                          alt=""
                          className="h-8 w-8 rounded-full"
                        />
                        <div className="min-w-0">
                          <div className="font-mono text-[13px]">
                            {formatTokenAmount(
                              Number(token.balance),
                              token.contract_decimals
                            )}{" "}
                            {token.contract_ticker_symbol}
                          </div>
                          <div className="font-mono text-[13px] text-muted-foreground">
                            {formatUsdValue(token.quote)}
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 flex-shrink-0 text-muted-foreground" aria-hidden="true" />
                      <div className="flex flex-1 items-center justify-end gap-3">
                        {quotesLoading ? (
                          <span className="qn-skeleton h-4 w-24" aria-label="Loading quote" />
                        ) : (
                          <>
                            <img
                              src={getTokenLogoFromAddress(outcomeToken, chainId)}
                              alt=""
                              className="h-8 w-8 rounded-full"
                            />
                            <div className="text-right">
                              <div className="whitespace-nowrap font-mono text-[13px]">
                                {quote?.output?.amount
                                  ? `${quote.output.amount.toFixed(6)} ${outcomeSymbol}`
                                  : `0 ${outcomeSymbol}`}
                              </div>
                              <div className="whitespace-nowrap font-mono text-[13px] text-muted-foreground">
                                {formatUsdValue(quote?.output?.value_usd || 0)}
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </CardContent>
          </Card>

          {(quoteError || buildError) && (
            <QnAlert tone="warning" title="Sweep unavailable">{quoteError || buildError}</QnAlert>
          )}
          <Button
            onClick={handleExecuteSwap}
            disabled={
              !hasAllQuotes || buildingCalls || sendingCalls
            }
            className="w-full"
          >
            {quotesLoading ? (
              <>
                <Loader2 className="animate-spin" />
                Calculating...
              </>
            ) : buildingCalls ? (
              <>
                <Loader2 className="animate-spin" />
                Building transaction...
              </>
            ) : (
              <>
                <Zap />
                {atomicSupported ? "Execute sweep" : "Sign transactions"}
              </>
            )}
          </Button>
        </div>

        <div className="grid gap-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-3 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Tokens to swap</dt>
                  <dd className="font-mono text-[13px]">{selectedTokens.length}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Total input value</dt>
                  <dd className="font-mono text-[13px]">${totalInputValue.toFixed(2)}</dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="flex-shrink-0 text-muted-foreground">Expected output</dt>
                  <dd className="min-w-0 text-right">
                    <div className="whitespace-nowrap font-mono text-[13px]">
                      ~{totalOutputValue.toFixed(6)} {outcomeSymbol}
                    </div>
                    <div className="whitespace-nowrap font-mono text-[13px] text-muted-foreground">
                      {formatUsdValue(totalOutputValueUsd)}
                    </div>
                  </dd>
                </div>

                <Separator />

                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Slippage tolerance</dt>
                  <dd className="font-mono text-[13px]">{(APP_CONFIG.SLIPPAGE_TOLERANCE * 100).toFixed(1)}%</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">Transaction mode</dt>
                  <dd>
                    <Badge variant={atomicSupported ? "success" : "warning"}>
                      {atomicSupported ? "Atomic batch" : "Individual txs"}
                    </Badge>
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>
                {atomicSupported ? "EIP-7702 benefits" : "Transaction info"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="grid gap-3">
                {(atomicSupported
                  ? [
                      { icon: Shield, title: "Single transaction", description: "All swaps in one atomic transaction" },
                      { icon: TrendingUp, title: "Gas efficient", description: "No individual approvals needed" },
                    ]
                  : [
                      { icon: Shield, title: "Multiple transactions", description: "You'll need to sign each swap individually" },
                      { icon: TrendingUp, title: "Still secure", description: "Each transaction is independent and safe" },
                    ]
                ).map(({ icon: Icon, title, description }) => (
                  <li key={title} className="flex items-start gap-3">
                    <Icon className="mt-0.5 h-4 w-4 flex-shrink-0 text-muted-foreground" strokeWidth={1.6} aria-hidden="true" />
                    <div>
                      <div className="text-sm">{title}</div>
                      <div className="text-[13px] text-muted-foreground">{description}</div>
                    </div>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
