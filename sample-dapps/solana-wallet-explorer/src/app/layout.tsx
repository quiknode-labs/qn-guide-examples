import type { Metadata } from "next";
import "../qn-kit/index.css";
import "./globals.css";
import { QnAppShell, QnThemeScript } from "../qn-kit/react";
import Search from "@/components/header/Search";

export const metadata: Metadata = {
  title: {
    template: '%s · Solana wallet explorer · Quicknode sample app',
    default: 'Solana wallet explorer · Quicknode sample app',
  },
  description: 'Look up any Solana wallet and see its SOL balance, SPL tokens, transactions and NFTs.',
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
          appId="solana-wallet-explorer"
          name="Solana wallet explorer"
          description="Look up any Solana wallet and see its SOL balance, SPL tokens, transactions and NFTs."
          chain={{ name: "Solana", network: "Mainnet", color: "#9945ff" }}
          products={["Core RPC", "Metaplex DAS API"]}
          sourceUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/solana-wallet-explorer"
        >
          <Search />
          {children}
        </QnAppShell>
      </body>
    </html>
  );
}
