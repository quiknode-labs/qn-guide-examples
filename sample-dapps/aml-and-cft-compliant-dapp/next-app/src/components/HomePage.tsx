// src/components/HomePage.tsx
"use client";

import React from "react";
import { QnAppShell, QnConfigNotice } from "@/qn-kit/react";
import { Header } from "./Header";
import { InfoBanner } from "@/components/InfoBanner";
import { StakingForm } from "./StakingForm";


export function HomePage({ missingEnv = [] }: { missingEnv?: string[] }) {
  return (
    <QnAppShell
      appId="aml-and-cft-compliant-dapp"
      name="Risk-based staking"
      description="Stake ETH only after your wallet passes an AML and CFT risk check, enforced in the smart contract through Chainlink Functions."
      chain={{ name: "Base", network: "Mainnet", color: "#0052ff" }}
      products={["Core RPC", "Risk Assessment API"]}
      guideUrl="https://www.quicknode.com/guides/ethereum-development/dapps/how-to-build-a-secure-dapp-with-aml-and-cft-compliance"
      sourceUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/aml-and-cft-compliant-dapp"
      headerAction={<Header />}
    >
      <div className="qn-stack">
        <QnConfigNotice
          missing={missingEnv}
          envFile="next-app/.env"
          title="Add your Quicknode endpoint and contract settings to run this app"
          docsUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/aml-and-cft-compliant-dapp#5-deploy-the-project"
        />
        <InfoBanner />
        <StakingForm />
      </div>
    </QnAppShell>
  );
}
