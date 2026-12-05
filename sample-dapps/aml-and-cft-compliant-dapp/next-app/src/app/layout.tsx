import React from "react";
import type { Metadata } from "next";
import "@mantine/core/styles.css";
import "@/qn-kit/index.css";
import "@/app/globals.css";
import { QnThemeScript } from "@/qn-kit/react";

export const metadata: Metadata = {
  title: "Risk-based staking · Quicknode sample app",
  description:
    "Stake ETH on Base only after your wallet passes an AML and CFT risk check from the Quicknode Risk Assessment API, enforced onchain with Chainlink Functions.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <QnThemeScript />
      </head>
      <body>{children}</body>
    </html>
  );
}
