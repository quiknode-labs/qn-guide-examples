import type { Metadata } from "next";
import "../qn-kit/index.css";
import "./globals.css";
import { Header } from "@/components/header";
import { Providers } from "@/components/providers";
import { QnAppShell, QnThemeScript } from "@/qn-kit/react";

export const metadata: Metadata = {
  title: "x402 playground · Quicknode sample app",
  description:
    "Experience x402 payments on Quicknode. Connect your wallet, authenticate via SIWE, and make paid RPC/REST calls across multiple chains.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <QnThemeScript />
      </head>
      <body suppressHydrationWarning>
        <Providers>
          <QnAppShell
            appId="x402-quicknode"
            name="x402 playground"
            description="Call blockchain RPC and REST methods on Quicknode with no account or API key: sign in with your wallet and pay per request in testnet USDC."
            chain={{ name: "Base", network: "Sepolia", color: "#0052ff" }}
            products={["x402", "Core RPC"]}
            guideUrl="https://www.quicknode.com/guides/x402/access-quicknode-endpoints-with-x402-payments"
            sourceUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/x402-quicknode"
            headerAction={<Header />}
          >
            {children}
          </QnAppShell>
        </Providers>
      </body>
    </html>
  );
}
