import type React from "react"
import type { Metadata } from "next"
import "../qn-kit/index.css"
import "./globals.css"
import { QnAppShell, QnConfigNotice, QnThemeScript } from "../qn-kit/react"
import { Web3Provider } from "@/components/providers"
import WalletButton from "@/components/wallet-button"

// Read the environment on each request, so the setup notice disappears once .env.local is filled in.
export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Token sweeper · Quicknode sample app",
  description: "Swap many small token balances into one token, in a single EIP-7702 batch transaction, on Base or Optimism.",
}

// What the app needs to run end to end (see .env.example). Only the names reach the page.
const REQUIRED_ENV = [
  "NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID",
  "NEXT_PUBLIC_BASE_RPC_URL",
  "NEXT_PUBLIC_OPTIMISM_RPC_URL",
  "COVALENT_API_KEY",
  "AERODROME_BASE_API",
  "VELODROME_OPTIMISM_API",
]

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const missing = REQUIRED_ENV.filter((name) => !process.env[name])

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <QnThemeScript />
      </head>
      <body suppressHydrationWarning>
        <Web3Provider>
          <QnAppShell
            appId="token-sweeper-eip-7702"
            name="Token sweeper"
            description="Swap many small token balances into one token, in a single EIP-7702 batch transaction, on Base or Optimism."
            chain={{ name: "Base", network: "Mainnet", color: "#0052ff" }}
            products={["Core RPC", "Swap API", "GoldRush Wallet API"]}
            sourceUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/token-sweeper-eip-7702"
            headerAction={<WalletButton />}
          >
            <div className="grid gap-8">
              <QnConfigNotice
                missing={missing}
                title="Add your Quicknode endpoints and API keys to run this app"
                docsUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/token-sweeper-eip-7702#-getting-started"
              />
              {children}
            </div>
          </QnAppShell>
        </Web3Provider>
      </body>
    </html>
  )
}
