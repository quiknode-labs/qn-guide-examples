"use client"

import { Zap, Shield, TrendingUp } from "lucide-react"
import { QnAlert } from "@/qn-kit/react"

const BENEFITS = [
  { icon: Zap, title: "One transaction", description: "Batch multiple swaps into a single signature" },
  { icon: Shield, title: "Secure and atomic", description: "All swaps succeed or fail together" },
  { icon: TrendingUp, title: "Gas efficient", description: "No individual approvals needed" },
]

export default function EIP7702Info() {
  return (
    <section className="qn-section" aria-labelledby="about-eip-7702">
      <div className="qn-section__head">
        <div>
          <h2 id="about-eip-7702" className="qn-section__title">
            About EIP-7702 smart accounts
          </h2>
          <p className="qn-section__desc max-w-[72ch]">
            EIP-7702 lets your regular wallet temporarily act as a smart account, so it can batch transactions
            without deploying a separate smart contract wallet.
          </p>
        </div>
        <span className="qn-badge qn-badge--outline">New standard</span>
      </div>

      <div className="qn-card qn-card--app grid gap-6">
        <ul className="grid gap-6 md:grid-cols-3">
          {BENEFITS.map(({ icon: Icon, title, description }) => (
            <li key={title} className="flex items-start gap-3">
              <Icon className="mt-0.5 h-4 w-4 flex-shrink-0 text-muted-foreground" strokeWidth={1.6} aria-hidden="true" />
              <div>
                <div className="text-sm">{title}</div>
                <div className="text-[13px] text-muted-foreground">{description}</div>
              </div>
            </li>
          ))}
        </ul>

        <QnAlert tone="info" title="Batch transaction options">
          <p>
            With a smart account: batch all swaps into one transaction using MetaMask, when it prompts you to
            switch to a smart account.
          </p>
          <p className="mt-1">
            Without a smart account: you can still sweep your tokens. You&apos;ll sign each swap transaction
            individually.
          </p>
        </QnAlert>
      </div>
    </section>
  )
}
