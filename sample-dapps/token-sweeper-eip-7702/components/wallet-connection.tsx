"use client"

import { QnEmptyState } from "@/qn-kit/react"
import WalletButton from "@/components/wallet-button"

export default function WalletConnection() {
  return (
    <QnEmptyState
      title="Connect your wallet to start"
      description="Token sweeper reads your token balances on Base or Optimism, then swaps the ones you pick into a single token. Nothing is signed until you review the swap."
      action={<WalletButton size="sm" variant="secondary" />}
    />
  )
}
