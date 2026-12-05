// src/App.tsx
import { useState } from "react";
import axios from "axios";
import "./index.css";
import ReportForm from "./components/ReportForm";
import ResultTable from "./components/ResultTable";
import { bb_getaddress } from "./helpers/blockbookMethods.ts";
import { calculateVariables } from "./helpers/calculateVariables.ts";
import { ExtendedResult, CalculateVariablesOptions } from "./interfaces.ts";
import { DateTime } from "luxon";
import {
  QnAppShell,
  QnConfigNotice,
  QnEmptyState,
  QnErrorState,
  QnSkeletonRows,
} from "./qn-kit/react";

type FormValues = [address: string, startDate: string, endDate: string, timezone: string];

// The Blockbook route answers 503 when QUICKNODE_ENDPOINT_URL is not set (see api/blockbook.ts).
function isMissingConfig(error: unknown) {
  return axios.isAxiosError(error) && error.response?.status === 503;
}

// Show the route's own message ("Blockbook did not return a result.") rather than axios's status text.
function errorMessage(error: unknown) {
  if (axios.isAxiosError(error) && typeof error.response?.data?.error === "string") {
    return error.response.data.error;
  }
  return error;
}

const App = () => {
  const [reportData, setReportData] = useState<ExtendedResult | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<unknown>(null);
  const [lastRequest, setLastRequest] = useState<FormValues | null>(null);

  const handleFormSubmit = (
    address: string,
    startDate: string,
    endDate: string,
    timezone: string
  ) => {
    setLoading(true); // Start loading
    setError(null);
    setLastRequest([address, startDate, endDate, timezone]);

    console.log("Form Submitted with values:", {
      address,
      startDate,
      endDate,
      timezone,
    });

    const configStartDate = DateTime.fromISO(startDate, {
      zone: timezone,
    });

    const configEndDate = DateTime.fromISO(endDate, {
      zone: timezone,
    });

    const options: CalculateVariablesOptions = {
      startDate: configStartDate,
      endDate: configEndDate,
      userTimezone: timezone,
    };

    bb_getaddress(address)
      .then((data) => {
        return calculateVariables(data, options);
      })
      .then((extendedData) => {
        setLoading(false);
        setReportData(extendedData);
      })
      .catch((error) => {
        setLoading(false);
        setError(error);
        console.error(error);
      });
  };

  return (
    <QnAppShell
      appId="bitcoin-transaction-report-generator"
      name="Bitcoin transaction report generator"
      description="Pick a Bitcoin address and a date range to get its transactions, with USD values and running balances, as a table you can export to CSV."
      chain={{ name: "Bitcoin", network: "Mainnet", color: "#f7931a" }}
      products={["Blockbook"]}
      guideUrl="https://www.quicknode.com/guides/quicknode-products/blockbook/how-to-generate-bitcoin-transaction-reports-with-blockbook"
      sourceUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/bitcoin-transaction-report-generator"
      width="wide"
    >
      <ReportForm onSubmit={handleFormSubmit} isLoading={loading} />

      {error && isMissingConfig(error) ? (
        <QnConfigNotice missing={["QUICKNODE_ENDPOINT_URL"]} envFile=".env" />
      ) : error ? (
        <QnErrorState
          title="Couldn't generate the report"
          error={errorMessage(error)}
          onRetry={lastRequest ? () => handleFormSubmit(...lastRequest) : undefined}
        />
      ) : null}

      {loading ? (
        <section className="qn-card qn-card--app" aria-busy="true">
          <div className="qn-card__header">
            <h2 className="qn-card__title">Report</h2>
            <p className="qn-card__description">
              Calling <code className="qn-mono">bb_getaddress</code>, then{" "}
              <code className="qn-mono">bb_gettickers</code> for each transaction's USD price…
            </p>
          </div>
          <div className="qn-card__content qn-stack">
            <div className="qn-metrics">
              {Array.from({ length: 4 }, (_, i) => (
                <span key={i} className="qn-skeleton" style={{ height: 76 }} />
              ))}
            </div>
            <QnSkeletonRows rows={8} height={28} />
          </div>
        </section>
      ) : reportData && !error ? (
        <ResultTable data={reportData} />
      ) : !error ? (
        <QnEmptyState
          title="No report yet"
          description="Enter a Bitcoin address and a date range, then press Generate. Not sure which address? Use the example under the address field."
        />
      ) : null}
    </QnAppShell>
  );
};

export default App;
