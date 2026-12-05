import type { Metadata } from "next";
import "../qn-kit/index.css";
import "./globals.css";
import { QnAppShell, QnConfigNotice, QnThemeScript } from "../qn-kit/react";

// Read the environment on each request, so the setup notice disappears once .env is filled in.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "AI-powered DeFi yield optimizer · Quicknode sample app",
  description:
    "Let AI help you build your DeFi strategy and get insights on Aerodrome pools.",
};

// What the app needs for live pools and AI strategies (see .env.example). Only the names reach the page.
const REQUIRED_ENV = ["QUICKNODE_ENDPOINT_URL", "ANTHROPIC_API_KEY"];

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
      <body suppressHydrationWarning={true}>
        <QnAppShell
          appId="ai-powered-defi-yield-optimizer"
          name="AI-powered DeFi yield optimizer"
          description="Browse live Aerodrome pools on Base, answer five questions about your risk, and get an AI-built liquidity strategy."
          chain={{ name: "Base", network: "Mainnet", color: "#0052ff" }}
          products={["Swap API"]}
          sourceUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/ai-powered-defi-yield-optimizer"
          width="wide"
        >
          <div className="grid gap-8">
            <QnConfigNotice
              missing={missing}
              envFile=".env"
              title="Add your Quicknode endpoint and Claude API key to run this app"
              docsUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/ai-powered-defi-yield-optimizer#3-environment-configuration"
            />
            {children}
          </div>
        </QnAppShell>
      </body>
    </html>
  );
}
