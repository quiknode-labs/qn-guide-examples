// src/components/HomePage.tsx
"use client";

import React from "react";
import { QnAppShell } from "@/qn-kit/react";
import { InfoBanner } from "@/components/InfoBanner";
import { StakingForm } from "./StakingForm";


export function HomePage() {
  return (
    <QnAppShell
      appId="aml-and-cft-compliant-dapp"
      name="Risk-based staking"
      description="Historical example of AML and CFT checks before staking ETH on Base. Chainlink Functions has shut down, so risk checks cannot complete."
      chain={{ name: "Base", network: "Mainnet", color: "#0052ff" }}
      products={["Core RPC", "Risk Assessment API"]}
      guideUrl="https://www.quicknode.com/guides/ethereum-development/dapps/how-to-build-a-secure-dapp-with-aml-and-cft-compliance"
      sourceUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/aml-and-cft-compliant-dapp"
    >
      <div className="qn-stack">
        <InfoBanner />
        <fieldset disabled style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
          <StakingForm />
        </fieldset>
      </div>
    </QnAppShell>
  );
}
