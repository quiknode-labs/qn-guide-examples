import type React from "react"
import type { Metadata } from "next"
import "../qn-kit/index.css"
import "./globals.css"
import { QnAppShell, QnThemeScript } from "../qn-kit/react"
import { Providers } from "@/components/providers"

export const metadata: Metadata = {
  title: "Flashblocks demo · Quicknode sample app",
  description:
    "Historical comparison of preconfirmed and canonical inclusion on Base Sepolia. Flashblocks timing can no longer be reproduced.",
  generator: "v0.dev",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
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
            description="Historical comparison of preconfirmed and canonical inclusion on Base Sepolia. Flashblocks timing can no longer be reproduced."
            chain={{ name: "Base", network: "Sepolia", color: "#0052ff" }}
            products={["Core RPC"]}
            guideUrl="https://www.quicknode.com/guides/base/flashblocks-in-your-app"
            sourceUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/flashblocks-base"
          >
            {children}
          </QnAppShell>
        </Providers>
      </body>
    </html>
  );
}
