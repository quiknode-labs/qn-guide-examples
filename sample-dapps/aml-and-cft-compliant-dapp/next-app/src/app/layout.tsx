import React from "react";
import type { Metadata } from "next";
import "@mantine/core/styles.css";
import "@/qn-kit/index.css";
import "@/app/globals.css";
import { QnThemeScript } from "@/qn-kit/react";

export const metadata: Metadata = {
  title: "Risk-based staking · Quicknode sample app",
  description:
    "Historical example of AML and CFT checks before staking ETH on Base. Chainlink Functions has shut down, so risk checks cannot complete.",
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
