import type { Metadata } from "next";
import "../qn-kit/index.css";
import "./globals.css";
import { QnAppShell, QnConfigNotice, QnThemeScript } from "../qn-kit/react";
import Navbar from "@/components/layout/Navbar";

// Read the environment on each request, so the setup notice disappears once .env.local is filled in.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "SQL Explorer cookbook · Quicknode sample app",
  description:
    "40+ ready-to-run SQL queries for Hyperliquid data via Quicknode's SQL Explorer REST API",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Only the name of a missing variable reaches the page, never its value.
  const missing = process.env.QUICKNODE_API_KEY ? [] : ["QUICKNODE_API_KEY"];

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <QnThemeScript />
      </head>
      <body>
        <QnAppShell
          appId="sql-explorer-cookbook"
          name="SQL Explorer cookbook"
          description="40+ ready-to-run SQL queries against Hyperliquid data, each with a table, a chart and copy-paste code for the SQL Explorer REST API."
          chain={{ name: "Hyperliquid", network: "Mainnet", color: "#97fce4" }}
          products={["SQL Explorer"]}
          sourceUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/sql-explorer-cookbook"
          width="wide"
        >
          <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
            <QnConfigNotice
              missing={missing}
              title="Add a Quicknode API key with the SQL application enabled"
              docsUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/sql-explorer-cookbook#setup"
            />
            <Navbar />
            {children}
          </div>
        </QnAppShell>
      </body>
    </html>
  );
}
