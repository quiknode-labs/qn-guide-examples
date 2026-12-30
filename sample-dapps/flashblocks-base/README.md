# Flashblocks Base App (Historical)

This app recorded how preconfirmed and canonical transaction inclusion differed on Base Sepolia before Denim. Flashblocks were retired on Base Sepolia and Mainnet. For current integrations, use the standard Base or Base Sepolia Viem chain and read canonical state. See the [Denim migration guide](https://www.quicknode.com/docs/base/flashblocks/overview).

The [historical comparison](https://www.quicknode.com/guides/base/flashblocks-in-your-app) shows what the two timers measured. You cannot reproduce the timing difference on current Base networks.

## Technology Stack

- **Framework**: Next.js
- **Language**: TypeScript
- **Styling**: Tailwind CSS + shadcn/ui components
- **Web3**: Viem, Wagmi, RainbowKit for wallet connections
- **State Management**: React hooks with custom state management

## Key Components

- **ComparisonPanel** (`components/comparison-panel.tsx`): Main orchestrator for side-by-side comparison view
- **MetricsDisplay** (`components/metrics-display.tsx`): Individual metrics display for each chain type
- **CTASection** (`components/cta-section.tsx`): Quicknode marketing integration and signup links
- **Header** (`components/header.tsx`): Application header with branding
- **Providers** (`components/providers.tsx`): Context providers for theme and Web3

## Custom Hooks Architecture

### Current Hooks
- **use-transaction-tracking.ts**: Manages transaction lifecycle, sending, and confirmation tracking
- **use-balance-tracker.ts**: Tracks wallet balances

### Implementation Details

#### Transaction Confirmation Strategy
- Uses Viem's `getBlock` with different client configurations, polling recent blocks every 100ms until the transaction is included

> Note: This implementation is not optimized for production use, but is suitable for demonstration purposes of the Flashblocks. In a production application, you would need to use `waitForTransactionReceipt` or a similar method to ensure transaction confirmation.

- **Flashblocks**: Uses `baseSepoliaPreconf` chain
- **Traditional**: Uses `baseSepolia` chain

> Note: The default block tag for **Base Sepolia Preconf** is `pending`. The `pending` tag is required for Flashblocks support.

- Dual client architecture for simultaneous transaction monitoring

#### Client Configuration
```typescript
import { createPublicClient, custom, http } from 'viem'
import { baseSepolia, baseSepoliaPreconf } from 'viem/chains'

const flashblocksRpc = process.env.NEXT_PUBLIC_FLASHBLOCKS_RPC_URL;
const canonicalRpc = process.env.NEXT_PUBLIC_BASE_SEPOLIA_RPC_URL;

function historicalTransport(url: string | undefined, name: string) {
  return url ? http(url) : custom({
    request: async () => { throw new Error(`Set ${name} to a browser-facing RPC URL.`); },
  }, { retryCount: 0 });
}

export const flashblocksClient = createPublicClient({
  chain: baseSepoliaPreconf, // Auto-uses "pending" for supported actions
  transport: historicalTransport(flashblocksRpc, "NEXT_PUBLIC_FLASHBLOCKS_RPC_URL"),
})

// Traditional client with 2s polling
export const traditionalClient = createPublicClient({
  chain: baseSepolia, // Uses "latest" by default
  transport: historicalTransport(canonicalRpc, "NEXT_PUBLIC_BASE_SEPOLIA_RPC_URL"),
});
```

## Development Commands

```bash
# Development
pnpm dev          # Start Next.js development server on port 3000
pnpm build        # Build production application
pnpm start        # Start production server
pnpm lint         # Run ESLint on codebase

# Package management
pnpm install      # Install dependencies
```

## Project Structure

```
/app/              # Next.js App Router pages and layouts
/components/       # React components (main UI + shadcn/ui)
  /ui/             # shadcn/ui component library
/hooks/            # Custom React hooks for blockchain interactions
/lib/              # Utilities, constants, client configs, and mock data
/types/            # TypeScript type definitions
/public/           # Static assets
/styles/           # Global CSS files
```

## Key Configuration Files

- **`lib/constants.ts`**: Centralized configuration including polling intervals and mock mode toggle
- **`lib/clients.ts`**: Viem client configurations for Flashblocks and traditional chains
- **`lib/wagmi.ts`**: Wagmi configuration with RainbowKit integration