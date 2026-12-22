"use client"

import { useCallback, useEffect, useState } from "react"
import { isAddress, zeroAddress } from "viem"
import { APP_CONFIG } from "@/types"

interface VerifiedToken {
  address: string
  listed: boolean
}

interface Catalog {
  chainId: number
  addresses: Set<string>
  timestamp: number
}

const cache = new Map<number, Catalog>()
export const invalidateVerifiedTokensCache = () => cache.clear()

export function useVerifiedTokens(chainId: number) {
  const [catalog, setCatalog] = useState<Catalog>()
  const [failedChain, setFailedChain] = useState<number>()
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    const cached = cache.get(chainId)
    setFailedChain(undefined)
    if (cached && Date.now() - cached.timestamp < APP_CONFIG.CACHE_TTL) {
      setCatalog(cached)
      return
    }

    setCatalog(undefined)
    const controller = new AbortController()
    const { signal } = controller
    async function load() {
      try {
        const response = await fetch(`/api/tokens/verified?chainId=${chainId}&limit=1000&listed_only=true`, { signal })
        if (!response.ok) throw new Error("Token list unavailable")
        const { tokens } = await response.json()
        if (!Array.isArray(tokens)) throw new Error("Invalid token list")

        // A list containing only native ETH has no sweepable ERC-20 contracts.
        const addresses = new Set<string>()
        for (const token of tokens as VerifiedToken[]) {
          if (token?.listed === true && isAddress(token.address) && token.address !== zeroAddress) {
            addresses.add(token.address.toLowerCase())
          }
        }
        if (signal.aborted) return
        const next = { chainId, addresses, timestamp: Date.now() }
        if (addresses.size) cache.set(chainId, next)
        setCatalog(next)
      } catch {
        if (!signal.aborted) setFailedChain(chainId)
      }
    }
    void load()
    return () => controller.abort()
  }, [chainId, refresh])

  const verifiedTokens = catalog?.chainId === chainId ? catalog.addresses : undefined
  const failed = failedChain === chainId
  const isTokenVerified = useCallback(
    (address: string) => verifiedTokens?.has(address.toLowerCase()) ?? false,
    [verifiedTokens],
  )
  const refetch = useCallback(() => {
    cache.delete(chainId)
    setRefresh(value => value + 1)
  }, [chainId])

  return {
    isTokenVerified,
    loading: !verifiedTokens && !failed,
    isReady: !!verifiedTokens?.size,
    apiStatus: failed ? "failed" : verifiedTokens ? "working" : "untested",
    error: failed
      ? "The network’s verified token list could not be loaded. Try again later."
      : verifiedTokens?.size === 0
      ? "The network’s token list currently contains no verified ERC-20 contracts. The sweeper excludes native ETH."
      : null,
    refetch,
  }
}
