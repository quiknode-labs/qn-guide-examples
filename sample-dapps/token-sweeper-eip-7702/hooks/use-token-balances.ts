"use client"

import { useState, useCallback, useEffect, useMemo, useRef } from "react"
import type { Address } from "viem"
import { useVerifiedTokens } from "./use-verified-tokens"
import { getCovalentChainName } from "@/lib/config"
import type { Token, ApiStatus, SupportedChainId } from "@/types"
import { APP_CONFIG } from "@/types"
import { logger } from "@/lib/logger"

// Cache to prevent duplicate API calls with versioning
interface TokenCacheEntry {
  data: Token[]
  timestamp: number
  version: number
}

const cache = new Map<string, TokenCacheEntry>()
let tokenCacheVersion = 1

// Utility function to invalidate token balance cache
export const invalidateTokenBalanceCache = () => {
  tokenCacheVersion++
  console.log(`🧹 Invalidated token balance cache, new version: ${tokenCacheVersion}`)
}



export function useTokenBalances(address: string | undefined, chainId: SupportedChainId) {
  const [tokens, setTokens] = useState<Token[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [apiStatus, setApiStatus] = useState<ApiStatus>('untested')
  
  const { isTokenVerified, loading: verifiedLoading, error: verificationError,
    isReady: verificationReady, refetch: retryCatalog } = useVerifiedTokens(chainId)
  const requestId = useRef(0)

  const cacheKey = useMemo(() => `${address}-${chainId}`, [address, chainId])

  const fetchTokens = useCallback(async () => {
    const id = ++requestId.current
    setError(null)
    if (!address || !verificationReady) {
      setTokens([])
      setLoading(false)
      setApiStatus('untested')
      return
    }

    // Check cache first (with version check)
    const cached = cache.get(cacheKey)
    if (cached && Date.now() - cached.timestamp < APP_CONFIG.CACHE_TTL && cached.version === tokenCacheVersion) {
      console.log(`📋 Loading tokens from cache for ${address}:`, cached.data.length, 'tokens')
      setTokens(cached.data.filter(token => isTokenVerified(token.contract_address)))
      setLoading(false)
      setApiStatus('working')
      return
    }

    setTokens([])
    setLoading(true)
    setError(null)

    try {
      const chainName = getCovalentChainName(chainId)
      
      const response = await fetch(`/api/covalent?chain=${chainName}&address=${address}`)
            
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
        throw new Error(errorData.error || `API request failed: ${response.status}`)
      }

      const data = await response.json()
      if (id !== requestId.current) return

      if (data && data.items) {
        setApiStatus('working')

        const filteredTokens = data.items
          .filter((token: unknown) => {
            if (!token || typeof token !== 'object') return false
            const tokenObj = token as Record<string, unknown>
            const isErc20 = Array.isArray(tokenObj.supports_erc) && tokenObj.supports_erc.includes("erc20")
            const isNotNative = !tokenObj.native_token
            const hasValue = typeof tokenObj.quote === 'number' && tokenObj.quote > APP_CONFIG.MIN_TOKEN_VALUE_USD
            const hasBalance = tokenObj.balance && tokenObj.balance !== "0"
            const isNotSpam = !tokenObj.is_spam
            const isVerified = typeof tokenObj.contract_address === 'string' && isTokenVerified(tokenObj.contract_address)
            
            // Log filtering decisions for debugging
            const tokenAddress = String(tokenObj.contract_address)
            if (isErc20 && isNotNative && hasValue && hasBalance && isNotSpam && !isVerified) {

              console.log(`🚫 Filtering out token: ${tokenObj.contract_ticker_symbol} (${tokenAddress})`)
              console.log(`Checks passed: isErc20=${isErc20}, isNotNative=${isNotNative}, hasValue=${hasValue}, hasBalance=${hasBalance}, isNotSpam=${isNotSpam}, isVerified=${isVerified}`)
            }
            
            return isErc20 && isNotNative && hasValue && hasBalance && isNotSpam && isVerified
          })
            .map((token: unknown): Token => {
              const tokenObj = token as Record<string, unknown>
              return {
                contract_address: String(tokenObj.contract_address) as Address,
                contract_name: String(tokenObj.contract_name || "Unknown Token"),
                contract_ticker_symbol: String(tokenObj.contract_ticker_symbol || "???"),
                contract_decimals: Number(tokenObj.contract_decimals ?? 18),
                logo_urls: {
                  token_logo_url: String(
                    (tokenObj.logo_urls as { token_logo_url?: string })?.token_logo_url ||
                    `/placeholder.svg?height=40&width=40&text=${tokenObj.contract_ticker_symbol}`
                  ),
                },
                supports_erc: Array.isArray(tokenObj.supports_erc) ? tokenObj.supports_erc.map(String) : ["erc20"],
                native_token: Boolean(tokenObj.native_token),
                is_spam: Boolean(tokenObj.is_spam),
                balance: String(tokenObj.balance || "0"),
                quote: Number(tokenObj.quote || 0),
              }
            })
            .sort((a: Token, b: Token) => b.quote - a.quote) // Sort by USD value descending

        console.log(`✅ Filtered ${data.items.length} raw tokens down to ${filteredTokens.length} verified tokens`)
        
        setTokens(filteredTokens)
        
        // Cache the result with version
        cache.set(cacheKey, {
          data: filteredTokens,
          timestamp: Date.now(),
          version: tokenCacheVersion
        })
        
        console.log(`💾 Cached ${filteredTokens.length} tokens for ${address}:`, filteredTokens.map((t: Token) => t.contract_ticker_symbol))
      } else {
        throw new Error("No token data received from API - response.data is null")
      }
    } catch (err: unknown) {
      if (id !== requestId.current) return
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred'
      logger.apiError('GET', `/api/covalent?chain=${getCovalentChainName(chainId)}&address=${address}`, err)
      setError(`Failed to fetch tokens: ${errorMessage}`)
      setApiStatus('failed')

      setTokens([])
    } finally {
      if (id === requestId.current) setLoading(false)
    }
  }, [address, chainId, isTokenVerified, verificationReady, cacheKey])

  useEffect(() => {
    void fetchTokens()
    return () => { requestId.current++ }
  }, [fetchTokens])

  return {
    tokens: verificationReady ? tokens : [],
    loading: loading || verifiedLoading,
    error: verificationError ?? error,
    apiStatus,
    refetch: () => {
      cache.delete(cacheKey)
      if (!verificationReady) retryCatalog()
      else void fetchTokens()
    },
  }
}
