"use client"

import { useState, useCallback, useRef } from "react"
import { formatUnits } from "viem"
import type { SwapQuote, Token, SupportedChainId } from "@/types"
import { APP_CONFIG } from "@/types"



export function useSwapQuotes() {
  const [quotes, setQuotes] = useState<Record<string, SwapQuote>>({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const activeRequestRef = useRef<string | null>(null)

  const fetchQuotes = useCallback(
    async (selectedTokens: string[], tokens: Token[], outcomeTokenAddress: string, chainId: SupportedChainId) => {
      // Create a unique key for this request
      const fetchKey = `${chainId}-${outcomeTokenAddress}-${[...selectedTokens].sort().join(',')}-${tokens.map(t => `${t.contract_address}:${t.balance}`).sort().join(',')}`
      
      // Skip if there's already an active request for this exact data
      if (activeRequestRef.current === fetchKey) {
        return
      }

      setLoading(true)
      setError(null)
      setQuotes({})
      activeRequestRef.current = fetchKey

      try {
        const newQuotes: Record<string, SwapQuote> = {}
        

        // Deduplicate tokens to avoid fetching the same token multiple times
        const uniqueTokenAddresses = [...new Set(selectedTokens)]

        // Fetch quotes for each unique selected token
        const quotePromises = uniqueTokenAddresses.map(async (tokenAddr) => {
          const token = tokens.find((t) => t.contract_address === tokenAddr)
          if (!token) return null

          try {
            // Calculate token amount from balance (PRD shows amount as integer, not wei)
            const tokenBalance = BigInt(token.balance)
            // Convert from wei to token units for API call
            const tokenAmount = formatUnits(tokenBalance, token.contract_decimals)

            const quoteUrl = `/api/swap/quote?chainId=${chainId}&from_token=${tokenAddr}&to_token=${outcomeTokenAddress}&amount=${tokenAmount}&slippage=${APP_CONFIG.SLIPPAGE_TOLERANCE}`

            const response = await fetch(quoteUrl)

            if (!response.ok) {
              const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
              throw new Error(errorData.error || `Quote API failed: ${response.status}`)
            }

            const data = await response.json()

            // New API response format with input/output objects
            if (data.input?.token?.address?.toLowerCase() === tokenAddr.toLowerCase() &&
                data.output?.token?.address?.toLowerCase() === outcomeTokenAddress.toLowerCase() &&
                Number.isFinite(data.output.amount) && data.output.amount > 0 && data.route) {

              return {
                tokenAddr,
                quote: {
                  input: data.input,
                  output: data.output,
                  route: data.route,
                  execution_price: data.execution_price || 0,
                  slippage: data.slippage || APP_CONFIG.SLIPPAGE_TOLERANCE,
                  route_found: true,
                  price_impact: data.price_impact || 0,
                  gas_estimate: data.gas_estimate || "0.002",
                },
              }
            } else {
              console.warn(`⚠️ No route found for ${token.contract_ticker_symbol} - missing required fields:`, {
                input: !!data.input,
                output: !!data.output,
                route: !!data.route
              })
              return null
            }
          } catch (tokenError: unknown) {
            const tokenErrorMessage = tokenError instanceof Error ? tokenError.message : 'Unknown error'
            console.error(`Error fetching quote for ${token.contract_ticker_symbol}:`, tokenErrorMessage)
            return null
          }
        })

        const results = await Promise.all(quotePromises)

        // Process results
        for (const result of results) {
          if (result) {
            newQuotes[result.tokenAddr] = result.quote
          }
        }

        if (activeRequestRef.current !== fetchKey) return
        if (Object.keys(newQuotes).length !== uniqueTokenAddresses.length) {
          throw new Error("A quote was unavailable. Go back and review your selection.")
        }
        setQuotes(newQuotes)
      } catch (err: unknown) {
        if (activeRequestRef.current !== fetchKey) return
        setQuotes({})
        setError(err instanceof Error ? err.message : "Quotes unavailable")
      } finally {
        if (activeRequestRef.current === fetchKey) {
          setLoading(false)
          activeRequestRef.current = null
        }
      }
    },
    [], // No dependencies needed as function doesn't use any external values
  )

  return {
    quotes,
    loading,
    error,
    fetchQuotes,
  }
}
