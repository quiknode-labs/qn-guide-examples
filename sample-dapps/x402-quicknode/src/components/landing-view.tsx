"use client";

import { Badge } from "@/components/ui/badge";
import { Section } from "@/components/ui/section";
import { QnEmptyState } from "@/qn-kit/react";
import { Header } from "./header";

const STEPS = [
  { title: "Connect a wallet", description: "Any browser wallet or a Coinbase smart wallet, on Base Sepolia." },
  { title: "Authenticate with SIWE", description: "Sign a message to prove you own the wallet. No tokens are spent." },
  { title: "Get testnet USDC", description: "Request testnet USDC from the faucet to pay for credits." },
  { title: "Call a method", description: "Run JSON-RPC or REST methods on five networks. Credits are bought for you when you run out." },
];

export function LandingView() {
  return (
    <Section className="grid gap-10">
      <QnEmptyState
        title="Pay-per-request access to 130+ chains"
        description="No account, API keys, or subscription needed. Connect a wallet, authenticate with SIWE, and start making RPC calls. Pay only for what you use, with USDC."
        action={<Header variant="secondary" size="sm" label="Connect wallet to try" />}
      />

      <section className="qn-section" aria-labelledby="how-it-works">
        <div className="qn-section__head">
          <div>
            <h2 id="how-it-works" className="qn-section__title">How it works</h2>
            <p className="qn-section__desc">Every request is paid for with an EVM signature, through <code className="qn-mono">@x402/fetch</code>. More in <a className="qn-inline-link" href="https://github.com/quiknode-labs/qn-x402-examples" target="_blank" rel="noopener noreferrer">qn-x402-examples</a>.</p>
          </div>
          <Badge>x402 on Quicknode</Badge>
        </div>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <li key={step.title} className="qn-card qn-card--app">
              <span className="qn-label qn-label--muted">Step {i + 1}</span>
              <p className="mt-3 text-base">{step.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{step.description}</p>
            </li>
          ))}
        </ol>
      </section>
    </Section>
  );
}
