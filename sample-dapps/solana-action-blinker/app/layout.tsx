import type { Metadata } from "next";
import "../qn-kit/index.css";
import "./globals.css";
import { QnAppShell, QnConfigNotice, QnThemeScript } from "../qn-kit/react";
import SolanaProviders from "@/components/SolanaProviders";
import Navbar from "@/components/Navbar";

// Read the environment on each request, so the setup notice disappears once .env.local is filled in.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Solana action blinker · Quicknode sample app",
  description: "Paste a Solana Action URL to see what it does, then run it from your wallet.",
};

// What the app needs to send transactions (see .env.example). Only the names reach the page.
const REQUIRED_ENV = ["QN_ENDPOINT", "NEXT_PUBLIC_CLUSTER"];

const NETWORKS: Record<string, string> = {
  "mainnet-beta": "Mainnet",
  devnet: "Devnet",
  testnet: "Testnet",
  local: "Local",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const missing = REQUIRED_ENV.filter((name) => !process.env[name]);
  const network = NETWORKS[process.env.NEXT_PUBLIC_CLUSTER || "local"] ?? process.env.NEXT_PUBLIC_CLUSTER;

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <QnThemeScript />
      </head>
      <body>
        <SolanaProviders>
          <QnAppShell
            appId="solana-action-blinker"
            name="Solana action blinker"
            description="Paste a Solana Action URL to see what it does, then run it from your wallet."
            chain={{ name: "Solana", network, color: "#9945ff" }}
            products={["Core RPC"]}
            guideUrl="https://www.quicknode.com/guides/solana-development/transactions/actions-and-blinks"
            sourceUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/solana-action-blinker"
            headerAction={<Navbar />}
          >
            <div className="grid gap-8">
              <QnConfigNotice
                missing={missing}
                title="Add your Quicknode Solana endpoint to send transactions"
                docsUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/solana-action-blinker#set-environment-variables"
              />
              {children}
            </div>
          </QnAppShell>
        </SolanaProviders>
      </body>
    </html>
  );
}
