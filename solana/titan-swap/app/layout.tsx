import type { Metadata } from "next";
import "../qn-kit/index.css";
import "./globals.css";
import { QnAppShell, QnConfigNotice, QnThemeScript } from "../qn-kit/react";
import { WalletProvider } from "./providers/WalletProvider";
import { WalletButton } from "@/components/WalletButton";

// Read the environment on each request, so the setup notice disappears once .env.local is filled in.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Titan meta-aggregation swap · Quicknode sample app",
  description:
    "A single-page Solana swap UI built on the Titan Gateway meta-aggregation API, served through Quicknode. Watch competing providers race for the best route, then build and submit the winning transaction yourself.",
};

// What the app needs to run (see .env.local.example). Only the names reach the page;
// QUICKNODE_RPC_TOKEN and TITAN_GATEWAY_AUTH are optional.
const REQUIRED_ENV = ["QUICKNODE_RPC_URL", "TITAN_GATEWAY_URL"];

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
            appId="titan-swap"
            name="Titan meta-aggregation swap"
            description="Watch Titan's providers race for the best route on a Solana swap, then build, sign and send the winning transaction yourself."
            chain={{ name: "Solana", network: "Mainnet", color: "#9945ff" }}
            products={["Core RPC", "Swap API"]}
            sourceUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/solana/titan-swap"
            headerAction={<WalletButton />}
          >
            <div className="grid gap-8">
              <QnConfigNotice
                missing={missing}
                title="Add your Quicknode Solana endpoint and Swap API (Titan) URL to run this app"
                docsUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/solana/titan-swap#setup"
              />
              {children}
            </div>
          </QnAppShell>
        </WalletProvider>
      </body>
    </html>
  );
}
