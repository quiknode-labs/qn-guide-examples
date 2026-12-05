'use client'

import * as React from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { WagmiProvider } from 'wagmi'
import { RainbowKitProvider } from '@rainbow-me/rainbowkit'
import { config } from '@/lib/wagmi'
import '@rainbow-me/rainbowkit/styles.css'
import { qnRainbowKitTheme } from '@/qn-kit/adapters/rainbowkit'

const queryClient = new QueryClient()

// Kit tokens only, so the modal follows the app's light/dark theme without re-rendering (see qn-kit/adapters/rainbowkit.ts).
const rainbowKitTheme = qnRainbowKitTheme()

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider theme={rainbowKitTheme}>
          {children}
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  )
}
