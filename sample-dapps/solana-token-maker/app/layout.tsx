import type { Metadata } from "next";
import "../qn-kit/index.css";
import "./globals.css";
import { QnAppShell, QnConfigNotice, QnThemeScript } from "../qn-kit/react";
import SolanaProviders from "@/components/SolanaProviders";
import Navbar from "@/components/Navbar";

// Read the environment on each request, so the setup notice disappears once .env.local is filled in.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Solana token maker · Quicknode sample app",
  description: "Create a Solana token with an image and metadata on IPFS, minted from your wallet.",
};

// What the app needs to upload and mint (see .env.example). Only the names reach the page.
const REQUIRED_ENV = ["QN_ENDPOINT", "QN_IPFS_API"];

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
  // Same default as utils/constants.ts.
  const network = NETWORKS[process.env.NEXT_PUBLIC_CLUSTER || "mainnet-beta"] ?? process.env.NEXT_PUBLIC_CLUSTER;

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <QnThemeScript />
      </head>
      <body>
        <SolanaProviders>
          <QnAppShell
            appId="solana-token-maker"
            name="Solana token maker"
            description="Create a Solana token: upload its image and metadata to IPFS, then mint it from your wallet."
            chain={{ name: "Solana", network, color: "#9945ff" }}
            products={["Core RPC", "IPFS"]}
            sourceUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/solana-token-maker"
            headerAction={<Navbar />}
          >
            <div className="grid gap-8">
              <QnConfigNotice
                missing={missing}
                title="Add your Quicknode Solana endpoint and IPFS key to mint tokens"
                docsUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/solana-token-maker#set-environment-variables"
              />
              {children}
            </div>
          </QnAppShell>
        </SolanaProviders>
      </body>
    </html>
  );
}
