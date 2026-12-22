"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Sparkles, ArrowRight, CheckCircle2, ChevronDown } from "lucide-react"
import WalletConnection from "@/components/wallet-connection"
import TokenPortfolio from "@/components/token-portfolio"
import SwapConfiguration from "@/components/swap-configuration"
import SocialCard from "@/components/social-card"
import EIP7702Info from "@/components/eip-7702-info"
import { QnAlert } from "@/qn-kit/react"
import { useAccount, useChainId, useCapabilities, useAccountEffect } from "wagmi"
import { Address, Hash } from "viem"
import { useTokenBalances } from "@/hooks/use-token-balances"
import { useOutcomeTokens } from "@/hooks/use-outcome-tokens"
import { logEnvironmentStatus } from "@/lib/env-validation"
import { getChainName } from "@/lib/config"
import type { SupportedChainId, SwapResult } from "@/types"
import { APP_CONFIG } from "@/types"

const STEPS = [
  { title: "Connect wallet", description: "Connect your wallet to view your token portfolio on Base or Optimism." },
  { title: "Select tokens", description: "Choose which dust tokens you want to consolidate, and the token to receive." },
  { title: "One-click sweep", description: "Execute all swaps in a single transaction." },
]

export default function TokenSweeperApp() {
  const { address, status } = useAccount()
  const chainId = useChainId()
  const { data: capabilities } = useCapabilities({ account: address })

  const { tokens, loading, refetch, apiStatus, error: portfolioError } = useTokenBalances(address, chainId as SupportedChainId)
  const { tokens: outcomeTokens, loading: outcomeTokensLoading } = useOutcomeTokens(chainId as SupportedChainId)
  const [selectedTokens, setSelectedTokens] = useState<string[]>([])
  const [outcomeToken, setOutcomeToken] = useState("")
  const [swapStep, setSwapStep] = useState<"select" | "configure" | "execute" | "success">("select")
  const [swapResult, setSwapResult] = useState<SwapResult | null>(null)

  // Check if atomic batch is supported
  const atomicSupported =
    capabilities?.[chainId]?.atomic?.status === "supported" ||
    capabilities?.[chainId]?.atomic?.status === "ready";

  // Validate environment on mount
  useEffect(() => {
    // Missing variables are shown by the setup notice in app/layout.tsx (QnConfigNotice).
    const result = logEnvironmentStatus()
    
    // Show user-friendly warnings for missing configuration
    if (!result.isValid) {
      console.warn('⚠️ Production configuration incomplete. Check the required environment variables.')
    }
  }, [])

  // Handle account connection/disconnection events
  useAccountEffect({
    onConnect() {
    },
    onDisconnect() {
      setSelectedTokens([])
      setOutcomeToken("")
      setSwapResult(null) 
      setSwapStep("select")
    },
  })

  // Selections and pending quotes belong to one account and network.
  useEffect(() => {
    setSelectedTokens([])
    setOutcomeToken("")
    setSwapResult(null)
    setSwapStep("select")
  }, [address, chainId])

  const handleTokenSelection = (tokenAddress: string, selected: boolean) => {
    if (selected) {
      setSelectedTokens((prev) => [...prev, tokenAddress])
    } else {
      setSelectedTokens((prev) => prev.filter((addr) => addr !== tokenAddress))
    }
  }

  const handleSelectAll = () => {
    const selectableTokens = tokens.filter((token) => !token.is_spam && token.quote > 0)
    setSelectedTokens(selectableTokens.map((token) => token.contract_address))
  }

  const handleDeselectAll = () => {
    setSelectedTokens([])
  }

  const handlePrepareSwap = () => {
    if (selectedTokens.length > 0 && outcomeToken) {
      setSwapStep("configure")
    }
  }

  const handleExecuteSwap = async (txHash?: string, isAtomic?: boolean) => {
    if (txHash) {
      const totalValue = selectedTokens.reduce((sum, tokenAddr) => {
        const token = tokens.find((t) => t.contract_address === tokenAddr)
        return sum + (token?.quote || 0)
      }, 0)

      setSwapResult({
        tokensSwapped: selectedTokens.length,
        totalValue,
        outcomeToken: outcomeToken as Address,
        chain: getChainName(chainId as SupportedChainId),
        txHash: txHash as Hash,
        chainId: chainId as SupportedChainId,
        isAtomic: isAtomic ?? atomicSupported,
      })
      setSwapStep("success")
    }
  }

  const handleNewSweep = () => {
    setSelectedTokens([])
    setOutcomeToken("")
    setSwapResult(null)
    setSwapStep("select")
    refetch()
  }


  if (status !== 'connected') {
    return (
      <div className="grid gap-10">
        <WalletConnection />

        <section className="qn-section" aria-labelledby="how-it-works">
          <div className="qn-section__head">
            <div>
              <h2 id="how-it-works" className="qn-section__title">How it works</h2>
              <p className="qn-section__desc">Pick the dust, pick the token you want, sign once.</p>
            </div>
          </div>
          <ol className="grid gap-4 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.title} className="qn-card qn-card--app">
                <span className="qn-label qn-label--muted">Step {i + 1}</span>
                <p className="mt-3 text-base">{step.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{step.description}</p>
              </li>
            ))}
          </ol>
        </section>

        <EIP7702Info />
      </div>
    );
  }

  if (swapStep === "success" && swapResult) {
    return (
      <div className="mx-auto grid w-full max-w-2xl gap-6">
        <div className="text-center">
          <CheckCircle2 className="mx-auto mb-4 h-10 w-10 text-up" strokeWidth={1.5} />
          <h2 className="qn-section__title">Wallet dust cleared</h2>
          <p className="qn-section__desc">Your tokens have been consolidated.</p>
        </div>

        <SocialCard result={swapResult} />

        <div className="flex justify-center">
          <Button onClick={handleNewSweep} variant="secondary">
            <Sparkles />
            New sweep
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="grid gap-8">
      {portfolioError && (
        <QnAlert tone="warning" title="Portfolio unavailable" action={<Button onClick={refetch}>Retry</Button>}>
          {portfolioError}
        </QnAlert>
      )}
      {!portfolioError && !atomicSupported && (
        <QnAlert
          tone="warning"
          title="Individual transactions mode"
          action={
            <Button size="sm" variant="secondary">
              Learn more about EIP-7702
            </Button>
          }
        >
          Your wallet doesn&apos;t support batch transactions yet. You can still sweep your tokens by signing each swap individually, or upgrade to a smart account for one-click batch transactions.
        </QnAlert>
      )}

      {!portfolioError && swapStep === "select" && (
        <div className="grid items-start gap-6 lg:grid-cols-3">
          <div className="min-w-0 lg:col-span-2">
            <TokenPortfolio
              tokens={tokens}
              loading={loading}
              selectedTokens={selectedTokens}
              onTokenSelect={handleTokenSelection}
              onSelectAll={handleSelectAll}
              onDeselectAll={handleDeselectAll}
              apiStatus={apiStatus}
              chainId={chainId as SupportedChainId}
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Sweep summary</CardTitle>
              <CardDescription>{selectedTokens.length} tokens selected to sweep</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                <label className="qn-field">
                  <span className="qn-field__label">Receive token</span>
                  <span className="qn-select qn-select--sm">
                    <select
                      value={outcomeToken}
                      onChange={(e) => setOutcomeToken(e.target.value)}
                      className={outcomeToken ? "qn-input" : "qn-input is-empty"}
                      disabled={outcomeTokensLoading}
                    >
                      <option value="">{outcomeTokensLoading ? "Loading tokens..." : "Select token..."}</option>
                      {outcomeTokens.map((token) => (
                        <option key={token.address} value={token.address}>
                          {token.symbol} - {token.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="qn-select__icon" width={14} height={14} strokeWidth={1.6} aria-hidden="true" />
                  </span>
                </label>

                <Separator />

                <dl className="grid gap-2 text-sm">
                  <div className="flex items-center justify-between">
                    <dt className="text-muted-foreground">Slippage</dt>
                    <dd className="font-mono text-[13px]">{(APP_CONFIG.SLIPPAGE_TOLERANCE * 100).toFixed(1)}%</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-muted-foreground">Batch support</dt>
                    <dd>
                      <Badge variant={atomicSupported ? "success" : "warning"}>
                        {atomicSupported ? "Available" : "Upgrade required"}
                      </Badge>
                    </dd>
                  </div>
                </dl>

                <Button
                  onClick={handlePrepareSwap}
                  disabled={selectedTokens.length === 0 || !outcomeToken}
                  className="w-full"
                >
                  Prepare swap
                  <ArrowRight />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {!portfolioError && (swapStep === "configure" || swapStep === "execute") && (
        <SwapConfiguration
          selectedTokens={selectedTokens}
          tokens={tokens}
          outcomeToken={outcomeToken}
          onExecute={handleExecuteSwap}
          onBack={() => setSwapStep("select")}
          executing={swapStep === "execute"}
          atomicSupported={atomicSupported}
          chainId={chainId as SupportedChainId}
        />
      )}
    </div>
  )
}
