// src/components/PortfolioSummary.tsx
import React from "react";
import { PortfolioSummaryProps } from "../interfaces";
import { QnMetric } from "../qn-kit/react";

const PortfolioSummary: React.FC<PortfolioSummaryProps> = ({
  totalValue,
  currency,
}) => {
  return (
    <QnMetric
      label="Total portfolio value"
      value={<span className="qn-mono">{totalValue.toFixed(2)}</span>}
      unit={currency}
      meta="Amount × current exchange rate, summed over your holdings"
    />
  );
};

export default PortfolioSummary;
