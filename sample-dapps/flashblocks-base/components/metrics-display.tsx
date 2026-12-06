import type React from "react"
import { formatEther } from "viem"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, Clock, Zap, Timer } from "lucide-react"
import type { ComparisonMetrics } from "@/types"

interface MetricsDisplayProps {
  type: "flashblocks" | "traditional"
  metrics: ComparisonMetrics
}

export const MetricsDisplay: React.FC<MetricsDisplayProps> = ({ type, metrics }) => {
  const isFlashblocks = type === "flashblocks"
  const Icon = isFlashblocks ? Zap : Timer
  const title = isFlashblocks ? "Flashblocks" : "Traditional"
  const blockTag = isFlashblocks ? "pending" : "latest"

  const formatBalance = (balance: bigint) => {
    return Number.parseFloat(formatEther(balance)).toFixed(10)
  }

  const getTransactionStatus = () => {
    if (!metrics.transactionTracker) return null

    const { status, confirmationTime, startTime } = metrics.transactionTracker
    const elapsed = Date.now() - startTime

    if (status === "confirmed") {
      return (
        <div className="flex items-center gap-2 text-up">
          <CheckCircle className="h-4 w-4" aria-hidden />
          <span>
            Confirmed in <span className="font-mono">{(confirmationTime! / 1000).toFixed(3)}s</span>
          </span>
        </div>
      )
    }

    return (
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-muted-foreground">
        <span className="flex items-center gap-2 text-foreground">
          <span className="qn-dot qn-dot--warning" aria-hidden />
          Pending for <span className="font-mono">{(elapsed / 1000).toFixed(3)}s</span>
        </span>
        <span className="flex items-center gap-1 text-[13px]">
          <Clock className="h-3.5 w-3.5" aria-hidden />
          Start time: {new Date(startTime).toLocaleString()}
        </span>
      </div>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Icon className="h-4 w-4 text-muted-foreground" aria-hidden />
            <h2 className="text-[16px]">{title}</h2>
          </div>
          <span className="qn-badge font-mono">{blockTag}</span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Balance */}
        <div className="space-y-1">
          <p className="qn-label qn-label--muted">Balance</p>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[22px] tabular-nums">{formatBalance(metrics.balance)} ETH</span>
            {metrics.transactionTracker?.balanceAfter !== undefined && (
              <Badge variant="success">Updated</Badge>
            )}
          </div>
        </div>

        {/* Transaction Status */}
        <div className="space-y-1">
          <p className="qn-label qn-label--muted">Tx status</p>
          <div className="text-[14px]">
            {getTransactionStatus() || <span className="text-muted-foreground">No transaction</span>}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
