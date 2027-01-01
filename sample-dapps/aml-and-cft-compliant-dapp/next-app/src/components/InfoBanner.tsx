// src/components/InfoBanner.tsx
"use client";

import React from "react";

export function InfoBanner() {
  return (
    <section className="qn-card qn-card--app" aria-labelledby="info-title">
      <div className="qn-card__header">
        <h2 id="info-title" className="qn-card__title">Risk-secured DeFi application</h2>
      </div>
      <div className="qn-card__content qn-stack qn-stack--sm">
        <p style={{ margin: 0 }}>
          This application uses the{" "}
          <a
            className="qn-inline-link"
            href="https://www.quicknode.com/add-ons/risk-assessment-api"
            target="_blank"
            rel="noreferrer"
          >
            Risk Assessment API
          </a>{" "}
          endpoint add-on from Quicknode to secure both frontend interactions
          and smart contract operations. Communication between the API and
          smart contract is done through Chainlink Functions.
        </p>
        <p className="qn-muted" style={{ margin: 0 }}>
          This security approach prevents not only UI-level interactions but also
          direct smart contract calls, creating a fully compliant DeFi
          application.
        </p>
      </div>
    </section>
  );
}
