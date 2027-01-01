"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { AlertTriangle, Search } from "lucide-react"
import { QnEmptyState, QnSkeletonRows } from "@/qn-kit/react"
import { formatUnits } from "viem"
import { getTokenLogoUrl } from "@/lib/utils"
import type { Token, ApiStatus, SupportedChainId } from "@/types"


interface TokenPortfolioProps {
  tokens: Token[]
  loading: boolean
  selectedTokens: string[]
  onTokenSelect: (tokenAddress: string, selected: boolean) => void
  onSelectAll: () => void
  onDeselectAll: () => void
  apiStatus?: ApiStatus
  chainId: SupportedChainId
}

export default function TokenPortfolio({
  tokens,
  loading,
  selectedTokens,
  onTokenSelect,
  onSelectAll,
  onDeselectAll,
  apiStatus = 'untested',
  chainId,
}: TokenPortfolioProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [showSpam] = useState(false)

  const filteredTokens = tokens.filter((token) => {
    const matchesSearch =
      token.contract_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      token.contract_ticker_symbol.toLowerCase().includes(searchTerm.toLowerCase())
    const spamFilter = showSpam || !token.is_spam
    const hasValue = token.quote > 0
    return matchesSearch && spamFilter && hasValue
  })

  const totalValue = selectedTokens.reduce((sum, tokenAddr) => {
    const token = tokens.find((t) => t.contract_address === tokenAddr)
    return sum + (token?.quote || 0)
  }, 0)

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Loading your tokens...</CardTitle>
        </CardHeader>
        <CardContent>
          <QnSkeletonRows rows={5} height={40} />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <CardTitle>Your token portfolio</CardTitle>
            {apiStatus === 'working' && (
              <Badge variant="success">Live data</Badge>
            )}
            {apiStatus === 'failed' && (
              <Badge variant="warning">Unavailable</Badge>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={onSelectAll}>
              Select all
            </Button>
            <Button variant="ghost" size="sm" onClick={onDeselectAll}>
              Deselect all
            </Button>
          </div>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            placeholder="Search tokens..."
            aria-label="Search tokens"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>

        {selectedTokens.length > 0 && (
          <div className="flex items-center justify-between rounded border border-border bg-secondary px-4 py-3 text-sm">
            <span>{selectedTokens.length} tokens selected</span>
            <span className="font-mono text-[13px]">${totalValue.toFixed(2)}</span>
          </div>
        )}
      </CardHeader>

      <CardContent>
        <ul className="max-h-96 overflow-y-auto border-t border-border">
          {filteredTokens.map((token) => (
            <li key={token.contract_address} className="border-b border-border">
              <div className="flex items-center gap-4 px-2 py-3 transition-colors hover:bg-accent">
                <Checkbox
                  checked={selectedTokens.includes(token.contract_address)}
                  onCheckedChange={(checked) => onTokenSelect(token.contract_address, checked as boolean)}
                  aria-label={`Select ${token.contract_name}`}
                />

                <img
                  src={getTokenLogoUrl(token, chainId)}
                  alt=""
                  className="h-8 w-8 rounded-full"
                />

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate text-sm">{token.contract_name}</span>
                    <Badge variant="outline">{token.contract_ticker_symbol}</Badge>
                    {token.is_spam && (
                      <Badge variant="destructive">
                        <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                        Spam
                      </Badge>
                    )}
                  </div>
                  <div className="font-mono text-[13px] text-muted-foreground">
                    {Number(formatUnits(BigInt(token.balance), token.contract_decimals)).toLocaleString()}
                  </div>
                </div>

                <div className="text-right font-mono text-[13px]">${token.quote.toFixed(2)}</div>
              </div>
            </li>
          ))}
        </ul>

        {filteredTokens.length === 0 && (
          <QnEmptyState
            bordered={false}
            title="No tokens to sweep"
            description={
              searchTerm
                ? "No token matches your search. Try a symbol such as USDC."
                : "No balances match the verified token list and minimum value on this network. Switch network from the header, or try another wallet."
            }
          />
        )}
      </CardContent>
    </Card>
  )
}
