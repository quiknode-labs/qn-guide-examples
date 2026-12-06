import type { Metadata } from "next";
import "../qn-kit/index.css";
import "./globals.css";
import { QnAppShell, QnConfigNotice, QnThemeScript } from "../qn-kit/react";
import { Providers } from "@/components/providers";
import { Toaster } from "@/components/ui/toaster";
import { WalletButton } from "@/components/wallet-button";

// Read the environment on each request, so the setup notice disappears once .env.local is filled in.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "RWA tokenizer · Quicknode sample app",
  description: "Mint, bridge, and trade tokenized real world assets across chains",
};

// What the app needs to mint and bridge (see .env.example). Only the names reach the page.
const REQUIRED_ENV = [
  "NEXT_PUBLIC_RPC_BASE_SEPOLIA",
  "NEXT_PUBLIC_RPC_SEPOLIA",
  "NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID",
  "NEXT_PUBLIC_PINATA_JWT",
  "NEXT_PUBLIC_RWA721_ADDRESS_BASE_SEPOLIA",
  "NEXT_PUBLIC_RWA721_ADDRESS_SEPOLIA",
];

// .env.example ships placeholder contract addresses ("0xYour…"); treat those as not set.
const isSet = (name: string) => {
  const value = process.env[name];
  return Boolean(value) && !value!.startsWith("0xYour");
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const missing = REQUIRED_ENV.filter((name) => !isSet(name));

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <QnThemeScript />
      </head>
      <body className="antialiased" suppressHydrationWarning>
        <Providers>
          <QnAppShell
            appId="rwa-tokenizer"
            name="RWA tokenizer"
            description="Mint real world assets as NFTs with IPFS metadata, then bridge them between Base Sepolia and Ethereum Sepolia with LayerZero V2."
            chain={{ name: "Base", network: "Sepolia", color: "#0052ff" }}
            products={["Core RPC"]}
            sourceUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/rwa-tokenizer"
            headerAction={<WalletButton />}
          >
            <div className="grid gap-8">
              <QnConfigNotice
                missing={missing}
                title="Add your RPC URLs, contract addresses and API keys to run this app"
                docsUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/rwa-tokenizer#step-6-update-frontend-environment-variables"
              />
              {children}
            </div>
          </QnAppShell>
        </Providers>
        <Toaster />
      </body>
    </html>
  );
}
