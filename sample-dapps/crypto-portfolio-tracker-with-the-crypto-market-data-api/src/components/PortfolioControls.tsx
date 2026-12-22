import React from "react";

import { Asset } from "../interfaces";
import { QnSelect } from "../qn-kit/react";

interface PortfolioControlsProps {
  currency: string;
  setCurrency: (currency: string) => void;
  timeInterval: string;
  setTimeInterval: (interval: string) => void;
  calculatePortfolioValue: () => void;
  exportCSV: () => void;
  currencies: Asset[];
  disableExport: boolean;
}
const PortfolioControls: React.FC<PortfolioControlsProps> = ({
  currency,
  setCurrency,
  timeInterval,
  setTimeInterval,
  calculatePortfolioValue,
  exportCSV,
  currencies,
  disableExport,
}) => (
  <div className="flex flex-wrap items-end gap-3">
    <QnSelect
      label="Currency"
      value={currency}
      onChange={(e) => setCurrency(e.target.value)}
    >
      {currencies.map((curr) => (
        <option key={curr.asset_id} value={curr.asset_id}>
          {curr.name} - {curr.asset_id}
        </option>
      ))}
    </QnSelect>
    <QnSelect
      label="Interval"
      value={timeInterval}
      onChange={(e) => setTimeInterval(e.target.value)}
    >
      <option value="5MIN">5 Minutes</option>
      <option value="1HRS">1 Hour</option>
      <option value="4HRS">4 Hour</option>
      <option value="1DAY">1 Day</option>
      <option value="7DAY">1 Week</option>
    </QnSelect>
    <button
      type="button"
      onClick={calculatePortfolioValue}
      className="qn-btn qn-btn--default qn-btn--size-sm"
    >
      Get historical chart
    </button>
    <button
      type="button"
      onClick={exportCSV}
      className="qn-btn qn-btn--secondary qn-btn--size-sm"
      disabled={disableExport}
    >
      Export as CSV
    </button>
  </div>
);

export default PortfolioControls;
