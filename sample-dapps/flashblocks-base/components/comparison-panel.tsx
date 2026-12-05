"use client"

import type React from "react"
import { useEffect } from "react"
import { useAccount } from "wagmi"
import { useTransactionTracking } from "@/hooks/use-transaction-tracking"
import { useBalanceTracker } from "@/hooks/use-balance-tracker"
import { MetricsDisplay } from "./metrics-display"
import { Button } from "@/components/ui/button"
import { Wallet, AlertCircle, ExternalLink } from "lucide-react"
import type { ComparisonMetrics } from "@/types"
import { QUICKNODE_LINKS } from "@/lib/constants"

export const ComparisonPanel: React.FC = () => {
  const { isConnected, address } = useAccount()

  const { sendTransaction, resetTransactions, flashblocksTracker, traditionalTracker, isTransactionInProgress } =
    useTransactionTracking()

  // Track balances for both sides
  const flashBalance = useBalanceTracker(address, "flashblocks");
  const tradBalance = useBalanceTracker(address, "traditional");

  // Update balance when transaction tracking provides new values
  useEffect(() => {
    if (flashblocksTracker?.balanceAfter !== undefined) {
      flashBalance.updateBalance(flashblocksTracker.balanceAfter);
    }

  }, [flashblocksTracker?.balanceAfter, flashBalance.updateBalance, ]);

  useEffect(() => {
    if (traditionalTracker?.balanceAfter !== undefined) {
      tradBalance.updateBalance(traditionalTracker.balanceAfter);
    }

  }, [traditionalTracker?.balanceAfter, tradBalance.updateBalance]);

  const flashMetrics: ComparisonMetrics = {
    balance: isConnected ? flashBalance.balance : BigInt(0),
    transactionTracker: flashblocksTracker,
  }

  const tradMetrics: ComparisonMetrics = {
    balance: isConnected ? tradBalance.balance : BigInt(0),
    transactionTracker: traditionalTracker,
  }

  return (
    <div className="space-y-6">
      {!isConnected && (
        <div className="flex items-center gap-3 rounded-sm border border-border bg-card p-4">
          <Wallet className="h-4 w-4 text-muted-foreground" aria-hidden />
          <p className="text-[14px] text-muted-foreground">
            Connect your wallet to unlock full features
          </p>
        </div>
      )}

      {/* Comparison Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MetricsDisplay type="flashblocks" metrics={flashMetrics} />
        <MetricsDisplay type="traditional" metrics={tradMetrics} />
      </div>

      {/* Transaction Controls */}
      <div className="flex flex-col items-center gap-4">
        <div className="flex w-full max-w-xl flex-col gap-3 sm:flex-row">
          <Button
            variant="secondary"
            onClick={() => window.open(QUICKNODE_LINKS.FAUCET, "_blank")}
          >
            Get testnet ETH
            <ExternalLink className="h-3.5 w-3.5" aria-hidden />
          </Button>
          {isConnected ? (
            <Button
              onClick={sendTransaction}
              disabled={isTransactionInProgress}
              className="flex-1"
            >
              {isTransactionInProgress
                ? "Transaction in progress..."
                : "Send 0.0001 ETH test transaction"}
            </Button>
          ) : (
            <Button disabled className="flex-1">
              <AlertCircle className="h-4 w-4" aria-hidden />
              Connect wallet to send test transaction
            </Button>
          )}
        </div>

        {(flashblocksTracker || traditionalTracker) && (
          <Button onClick={resetTransactions} variant="ghost" size="sm">
            Reset demo
          </Button>
        )}
      </div>
    </div>
  );
}
