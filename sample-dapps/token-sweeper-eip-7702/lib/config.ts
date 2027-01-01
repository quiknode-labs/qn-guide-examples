import type { SupportedChainId } from "@/types"
import { SUPPORTED_CHAINS } from "@/types"

/**
 * Utility functions for chain operations
 */
export const getChainName = (chainId: number): string => {
  switch (chainId) {
    case SUPPORTED_CHAINS.BASE:
      return "Base"
    case SUPPORTED_CHAINS.OPTIMISM:
      return "Optimism"
    default:
      return "Base" // Default fallback
  }
}

export const getCovalentChainName = (chainId: number): string => {
  switch (chainId) {
    case SUPPORTED_CHAINS.BASE:
      return "base-mainnet"
    case SUPPORTED_CHAINS.OPTIMISM:
      return "optimism-mainnet"
    default:
      return "base-mainnet"
  }
}

export const getTrustWalletChainName = (chainId: SupportedChainId): string | null => {
  switch (chainId) {
    case SUPPORTED_CHAINS.BASE:
      return "base"
    case SUPPORTED_CHAINS.OPTIMISM:
      return "optimism"
    default:
      return null
  }
}

/**
 * Environment variables with proper typing
 */
export interface ServerEnvironmentConfig {
  covalentApiKey?: string
  aerodromeBaseApi?: string
  velodromeOptimismApi?: string
}

export const getServerConfig = (): ServerEnvironmentConfig => ({
  covalentApiKey: process.env.COVALENT_API_KEY,
  aerodromeBaseApi: process.env.AERODROME_BASE_API,
  velodromeOptimismApi: process.env.VELODROME_OPTIMISM_API,
})

/**
 * DEX API endpoints mapping
 */
export const DEX_API_ENDPOINTS: Record<SupportedChainId, string> = {
  [SUPPORTED_CHAINS.BASE]: process.env.AERODROME_BASE_API || "",
  [SUPPORTED_CHAINS.OPTIMISM]: process.env.VELODROME_OPTIMISM_API || "",
} as const