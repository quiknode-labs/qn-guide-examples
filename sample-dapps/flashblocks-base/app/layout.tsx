import type React from "react"
import type { Metadata } from "next"
import "../qn-kit/index.css"
import "./globals.css"
import { QnAppShell, QnConfigNotice, QnThemeScript } from "../qn-kit/react"
import { Providers } from "@/components/providers"
import { Header } from "@/components/header"

// Read the environment on each request, so the setup notice disappears once .env.local is filled in.
export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Flashblocks demo · Quicknode sample app",
  description:
    "Experience the speed difference between Flashblocks and traditional blocks. Built with Quicknode infrastructure.",
  generator: "v0.dev",
}

// What the app reads in the browser (see .env.example). Only the names reach the page.
const REQUIRED_ENV = [
  "NEXT_PUBLIC_FLASHBLOCKS_RPC_URL",
  "NEXT_PUBLIC_BASE_SEPOLIA_RPC_URL",
  "NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID",
]

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const missing = REQUIRED_ENV.filter((name) => !process.env[name])

  return (
    <html lang="en" suppressHydrationWarning={true}>
      <head>
        <QnThemeScript />
      </head>
      <body suppressHydrationWarning={true}>
        <Providers>
          <QnAppShell
            appId="flashblocks-base"
            name="Flashblocks demo"
            description="Send a test transaction on Base Sepolia and compare when Flashblocks and traditional blocks confirm it."
            chain={{ name: "Base", network: "Sepolia", color: "#0052ff" }}
            products={["Core RPC"]}
            guideUrl="https://www.quicknode.com/guides/base/flashblocks-in-your-app"
            sourceUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/flashblocks-base"
            headerAction={<Header />}
          >
            <div className="grid gap-8">
              <QnConfigNotice
                missing={missing}
                title="Add your Base Sepolia RPC URLs and WalletConnect project ID to run this app"
                docsUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/flashblocks-base#project-setup"
              />
              {children}
            </div>
          </QnAppShell>
        </Providers>
      </body>
    </html>
  );
}
