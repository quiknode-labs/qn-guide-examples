import React, { useState, useEffect } from "react";

import PortfolioInput from "./components/PortfolioInput";
import PortfolioSummary from "./components/PortfolioSummary";
import HistoricalChart from "./components/HistoricalChart";
import PortfolioPieChart from "./components/PortfolioPieChart";
import PortfolioControls from "./components/PortfolioControls";
import { fetchAssets } from "./services/cryptoAPI";
import { Asset, PortfolioHolding, HistoricalDataEntry } from "./interfaces";
import {
  addHolding,
  updateHolding,
  removeHolding,
  fetchPortfolioData,
  fetchTotalPortfolioValue,
  handleExportCSV,
} from "./utils/portfolioUtils";

import {
  QnAlert,
  QnAppShell,
  QnConfigNotice,
  QnEmptyState,
  QnSkeletonRows,
} from "./qn-kit/react";

// A Vite app has no server: the endpoint is read in the browser, so we only check that it is set.
const endpointMissing = !import.meta.env.VITE_QUICKNODE_ENDPOINT;

const App: React.FC = () => {
  const [holdings, setHoldings] = useState<PortfolioHolding[]>([]);
  const [totalValue, setTotalValue] = useState(0);
  const [historicalData, setHistoricalData] = useState<HistoricalDataEntry[]>(
    []
  );
  const [currency, setCurrency] = useState("USD");
  const [timeInterval, setTimeInterval] = useState("1DAY");
  const [exchangeRates, setExchangeRates] = useState<{ [key: string]: number }>(
    {}
  );
  const [assets, setAssets] = useState<{
    currencies: Asset[];
    cryptos: Asset[];
  }>({ currencies: [], cryptos: [] });
  const [initialized, setInitialized] = useState(false);
  const [loading, setLoading] = useState(false);
  // UI only: tells "still loading the asset list" apart from "v1/getAssets returned nothing".
  const [assetsLoaded, setAssetsLoaded] = useState(false);

  useEffect(() => {
    // Load holdings from local storage
    const storedHoldings = localStorage.getItem("holdings");
    if (storedHoldings) {
      setHoldings(JSON.parse(storedHoldings));
    }

    // Fetch available assets
    const fetchAndSetAssets = async () => {
      const { currencies, cryptos } = await fetchAssets();
      setAssets({ currencies, cryptos });
      setAssetsLoaded(true);
    };

    fetchAndSetAssets();

    setInitialized(true);
  }, []);

  useEffect(() => {
    if (initialized) {
      // Save holdings to local storage
      localStorage.setItem("holdings", JSON.stringify(holdings));
      if (holdings.length > 0) {
        // Automatically fetch total portfolio value
        const fetchTotalValue = async () => {
          await fetchTotalPortfolioValue(
            holdings,
            currency,
            setExchangeRates,
            setTotalValue,
            setLoading
          );
        };
        fetchTotalValue();
      } else {
        setTotalValue(0);
        setExchangeRates({});
        setLoading(false);
      }
    }
  }, [holdings, currency, initialized]);

  return (
    <QnAppShell
      appId="crypto-portfolio-tracker-with-the-crypto-market-data-api"
      name="Crypto portfolio tracker"
      description="Add your crypto holdings to see what they are worth today and how their value changed over time."
      products={["Crypto Market Data API"]}
      sourceUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/crypto-portfolio-tracker-with-the-crypto-market-data-api"
    >
      <div className="qn-stack">
        <QnAlert tone="warning" title="Reference only: the Crypto Market Data API add-on is no longer offered">
          <p>
            This app can no longer fetch market data end to end. The code stays as a reference.{" "}
            <a className="qn-inline-link" href="https://www.quicknode.com/add-ons" target="_blank" rel="noreferrer">
              Browse current add-ons
            </a>
            .
          </p>
        </QnAlert>

        {endpointMissing ? (
          <QnConfigNotice
            missing={["VITE_QUICKNODE_ENDPOINT"]}
            envFile=".env"
            title="Add your Quicknode endpoint to run this app"
          />
        ) : null}

        {assetsLoaded && assets.cryptos.length === 0 && !endpointMissing ? (
          <QnEmptyState
            title="No assets returned"
            description={
              <>
                <code className="qn-mono">v1/getAssets</code> returned no assets. Check that your endpoint has the
                Crypto Market Data API add-on, and see the browser console for the request error.
              </>
            }
          />
        ) : null}

        <PortfolioInput
          onAddHolding={(asset, amount) =>
            setHoldings(addHolding(holdings, asset, amount))
          }
          assets={assets.cryptos}
          holdings={holdings}
          onUpdateHolding={(index, amount) =>
            setHoldings(updateHolding(holdings, index, amount))
          }
          onRemoveHolding={(index) =>
            setHoldings(removeHolding(holdings, index))
          }
        />
        <PortfolioControls
          currency={currency}
          setCurrency={setCurrency}
          timeInterval={timeInterval}
          setTimeInterval={setTimeInterval}
          calculatePortfolioValue={() =>
            fetchPortfolioData(
              holdings,
              currency,
              timeInterval,
              100,
              setHistoricalData,
              setLoading
            )
          }
          exportCSV={() => handleExportCSV(historicalData)}
          currencies={assets.currencies}
          disableExport={historicalData.length === 0}
        />

        {loading && (
          <div className="grid gap-4 md:grid-cols-2" aria-busy="true">
            <section className="qn-card qn-card--app">
              <QnSkeletonRows rows={2} height={28} />
            </section>
            <section className="qn-card qn-card--app">
              <span className="qn-skeleton block" style={{ height: 280 }} />
            </section>
          </div>
        )}

        {!loading && totalValue === 0 && holdings.length === 0 && (
          <QnEmptyState
            title="No holdings yet"
            description="Pick an asset, enter an amount and add it. Its current value and the portfolio chart appear here."
          />
        )}

        {!loading && totalValue === 0 && holdings.length > 0 && !endpointMissing && (
          <QnEmptyState
            title="No value for these holdings"
            description={
              <>
                <code className="qn-mono">v1/getCurrentExchangeRates</code> returned no rates in {currency}. Try
                another currency, or see the browser console for the request error.
              </>
            }
          />
        )}

        {!loading && totalValue !== 0 && (
          <div className="qn-stack">
            <div className="grid items-start gap-4 md:grid-cols-2">
              <PortfolioSummary totalValue={totalValue} currency={currency} />
              <section className="qn-card qn-card--app">
                <div className="qn-card__header">
                  <h2 className="qn-card__title">Portfolio chart</h2>
                  <p className="qn-card__description">
                    From <code className="qn-mono">v1/getCurrentExchangeRates</code>
                  </p>
                </div>
                <div className="qn-card__content h-72">
                  <PortfolioPieChart
                    holdings={holdings}
                    exchangeRates={exchangeRates}
                    currency={currency}
                  />
                </div>
              </section>
            </div>
            <section className="qn-card qn-card--app">
              <div className="qn-card__header">
                <h2 className="qn-card__title">Historical portfolio value</h2>
                <p className="qn-card__description">
                  From <code className="qn-mono">v1/getHistoricalExchangeRates</code>
                </p>
              </div>
              <div className="qn-card__content">
                <HistoricalChart data={historicalData} currency={currency} />
              </div>
            </section>
          </div>
        )}
      </div>
    </QnAppShell>
  );
};

export default App;
