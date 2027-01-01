import type { Metadata } from "next";
import "../qn-kit/index.css";
import "./globals.css";
import { QnAppShell, QnThemeScript } from "../qn-kit/react";

// Read the environment on each request, so the setup notice disappears once .env is filled in.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "AI-powered DeFi yield optimizer · Quicknode sample app",
  description:
    "Let AI help you build your DeFi strategy and get insights on Aerodrome pools.",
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
      <body suppressHydrationWarning={true}>
        <QnAppShell
          appId="ai-powered-defi-yield-optimizer"
          name="AI-powered DeFi yield optimizer"
          description="Browse Aerodrome pools on Base. Connect Claude to build a liquidity strategy from your risk preferences."
          chain={{ name: "Base", network: "Mainnet", color: "#0052ff" }}
          products={["Swap API"]}
          sourceUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/ai-powered-defi-yield-optimizer"
          width="wide"
        >
          <div className="grid gap-8">
            {children}
          </div>
        </QnAppShell>
      </body>
    </html>
  );
}
