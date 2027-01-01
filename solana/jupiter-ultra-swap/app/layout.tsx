import type { Metadata } from "next";
import "../qn-kit/index.css";
import "./globals.css";
import { QnAppShell, QnConfigNotice, QnThemeScript } from "../qn-kit/react";
import { WalletProvider } from "./providers/WalletProvider";
import { WalletButton } from "@/components/WalletButton";

// Read the environment on each request, so the setup notice disappears once .env.local is filled in.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Jupiter Ultra swap · Quicknode sample app",
  description: "This demo uses the legacy Jupiter Ultra API to quote and sign a Solana swap. Use Jupiter Swap V2 for new integrations.",
};

// What the app needs to run end to end (see .env.example). Only the names reach the page.
const REQUIRED_ENV = ["QUICKNODE_RPC_URL", "JUPITER_API_KEY"];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const missing = REQUIRED_ENV.filter((name) => !process.env[name]);

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <QnThemeScript />
      </head>
      <body suppressHydrationWarning>
        <WalletProvider>
          <QnAppShell
            appId="jupiter-ultra-swap"
            name="Jupiter Ultra swap"
            description="This demo uses the legacy Jupiter Ultra API to quote and sign a Solana swap. Use Jupiter Swap V2 for new integrations."
            chain={{ name: "Solana", network: "Mainnet", color: "#9945ff" }}
            products={["Core RPC"]}
            guideUrl="https://www.quicknode.com/guides/solana-development/3rd-party-integrations/jupiter-ultra-swap"
            sourceUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/solana/jupiter-ultra-swap"
            headerAction={<WalletButton />}
          >
            <div className="grid gap-8">
              <QnConfigNotice
                missing={missing}
                title="Add your Quicknode Solana endpoint and Jupiter API key to run this app"
                docsUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/solana/jupiter-ultra-swap#setup"
              />
              {children}
            </div>
          </QnAppShell>
        </WalletProvider>
      </body>
    </html>
  );
}
