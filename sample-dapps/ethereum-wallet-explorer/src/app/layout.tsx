import React from 'react'
import type { Metadata } from "next";
import "../qn-kit/index.css";
import "./globals.css";
import { QnAppShell, QnThemeScript } from "../qn-kit/react";
import Search from "../components/header/Search";

export const metadata: Metadata = {
  title: {
    template: '%s · Ethereum wallet explorer · Quicknode sample app',
    default: 'Ethereum wallet explorer · Quicknode sample app',
  },
  description: 'Look up any Ethereum wallet and see its ETH balance, transactions, ERC-20 tokens and NFTs.',
  metadataBase: new URL('https://some-example-site.sh'),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <QnThemeScript />
      </head>
      <body>
        <QnAppShell
          appId="ethereum-wallet-explorer"
          name="Ethereum wallet explorer"
          description="Look up any Ethereum wallet or ENS name and see its ETH balance, transactions, ERC-20 tokens and NFTs."
          chain={{ name: "Ethereum", network: "Mainnet", color: "#627eea" }}
          products={["Core RPC", "Token and NFT API", "Blockbook"]}
          sourceUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/ethereum-wallet-explorer"
        >
          <Search />
          {children}
        </QnAppShell>
      </body>
    </html>
  );
}
