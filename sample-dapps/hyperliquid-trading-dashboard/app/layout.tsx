import "../qn-kit/index.css";
import "./globals.css";
import type { Metadata } from "next";
import { QnAppShell, QnThemeScript } from "../qn-kit/react";

export const metadata: Metadata = {
  title: "Hyperliquid trading dashboard · Quicknode sample app",
  description: "Track Hyperliquid whales, liquidations and trending coins from a live HyperCore gRPC stream."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* A trading screen: dark by default; the toggle still switches to light. */}
        <QnThemeScript defaultTheme="dark" />
      </head>
      <body>
        <QnAppShell
          appId="hyperliquid-trading-dashboard"
          name="Hyperliquid trading dashboard"
          description="Track Hyperliquid whales, liquidations and trending coins from a live HyperCore gRPC stream, stored in Postgres."
          chain={{ name: "Hyperliquid", network: "Mainnet", color: "#97fce4" }}
          products={["Hyperliquid gRPC"]}
          sourceUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/hyperliquid-trading-dashboard"
          width="wide"
        >
          {children}
        </QnAppShell>
      </body>
    </html>
  );
}
