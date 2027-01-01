import type { Metadata } from "next";
import "../qn-kit/index.css";
import "./globals.css";
import { SelectedWalletAccountContextProvider } from "@/context/SelectedWalletAccountContextProvider";
import { Nav } from "@/components/Nav";
import { WalletConnectButton } from "@/components/WalletConnectButton";
import { QnAppShell, QnConfigNotice, QnThemeScript } from "../qn-kit/react";

// Read the environment on each request, so the setup notice disappears once .env is filled in.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Solana staking · Quicknode sample app",
  description:
    "Stake SOL to a validator from your browser wallet, then see your stake accounts."
};

// The server decides what's missing; only the names reach the page (see .env.example).
function missingEnv(): string[] {
  const network = (process.env.NEXT_PUBLIC_NETWORK_ENV || "devnet").toLowerCase();
  const rpcVar =
    network === "mainnet"
      ? "MAINNET_RPC_ENDPOINT"
      : network === "testnet"
        ? "TESTNET_RPC_ENDPOINT"
        : "DEVNET_RPC_ENDPOINT";
  return [rpcVar, "NEXT_PUBLIC_VALIDATOR_ADDRESS"].filter(
    (name) => !process.env[name]
  );
}

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const missing = missingEnv();
  const network = (process.env.NEXT_PUBLIC_NETWORK_ENV || "devnet").toLowerCase();

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <QnThemeScript />
      </head>
      <body suppressHydrationWarning>
        <SelectedWalletAccountContextProvider>
          <QnAppShell
            appId="solana-staking-ui"
            name="Solana staking"
            description="Stake SOL to a validator from your browser wallet, then see your stake accounts."
            chain={{
              name: "Solana",
              network: network === "mainnet" ? "Mainnet" : network === "testnet" ? "Testnet" : network === "devnet" ? "Devnet" : "Unknown network",
              color: "#9945ff"
            }}
            products={["Core RPC"]}
            sourceUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/solana-staking-ui"
            headerAction={<WalletConnectButton compact />}
          >
            <div className="grid gap-8">
              <QnConfigNotice
                missing={missing}
                envFile=".env"
                title="Add your Quicknode Solana endpoint and validator to run this app"
                docsUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/solana-staking-ui#set-environment-variables"
              />
              <Nav />
              {children}
            </div>
          </QnAppShell>
        </SelectedWalletAccountContextProvider>
      </body>
    </html>
  );
}
