"use client"

import { useState, useCallback } from "react"
import { formatUnits, isAddress, isHex, zeroAddress, type Address } from "viem"
import type { SwapCall, SwapBuildParams, Token, SupportedChainId } from "@/types"
import { APP_CONFIG } from "@/types"



// Note: With EIP-7702 and MetaMask, we don't need a separate Sweeper contract
// MetaMask handles the delegation and batch execution automatically

export function useSwapBuilder() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const buildSwapCalls = useCallback(
    async (
      selectedTokens: string[],
      tokens: Token[],
      outcomeTokenAddress: string,
      chainId: SupportedChainId,
      userWalletAddress: string,
    ): Promise<SwapCall[]> => {
      setLoading(true)
      setError(null)

      try {
        const calls: SwapCall[] = []

        // Build swap calls for each selected token
        const buildPromises = selectedTokens.map(async (tokenAddr) => {
          const token = tokens.find((t) => t.contract_address === tokenAddr)
          if (!token) throw new Error("A selected token is no longer available")

          // Convert balance from wei to token units for API (as per PRD spec)
          const tokenAmount = formatUnits(BigInt(token.balance), token.contract_decimals)

          const buildParams: SwapBuildParams = {
            from_token: tokenAddr as Address,
            to_token: outcomeTokenAddress as Address,
            amount: tokenAmount, // Convert to token units, not wei
            wallet_address: userWalletAddress as Address, // User's actual wallet address
            slippage: APP_CONFIG.SLIPPAGE_TOLERANCE,
          }

          const buildUrl = `/api/swap/build?chainId=${chainId}`

          const response = await fetch(buildUrl, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(buildParams),
          })

          if (!response.ok) {
            const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
            throw new Error(errorData.error || `Build API failed: ${response.status}`)
          }

          const data = await response.json()

          if (!data.success || !Array.isArray(data.transactions) || !data.transactions.length) {
            throw new Error("Unable to build a complete swap for " + token.contract_ticker_symbol)
          }
          return data.transactions.map(({ transaction }: { transaction?: SwapCall }) => {
            if (!transaction || !isAddress(transaction.to) || transaction.to === zeroAddress ||
                !isHex(transaction.data) || transaction.data.length < 10 || transaction.data.length % 2) {
              throw new Error("Invalid swap transaction")
            }
            return { to: transaction.to, data: transaction.data, value: BigInt(transaction.value ?? 0) }
          })
        })

        // Never forward a partial batch if one token failed to build.
        const results = await Promise.all(buildPromises)
        for (const result of results) calls.push(...result)
        return calls
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Failed to build swap")
        throw err
      } finally {
        setLoading(false)
      }
    },
    [], // No dependencies needed as function doesn't use any external values
  )

  return {
    buildSwapCalls,
    loading,
    error,
  }
}
