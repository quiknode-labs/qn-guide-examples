import '../qn-kit/index.css';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import './styles.css';
import { QnAppShell } from '../qn-kit/react';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QnAppShell
      appId="hyperliquid-tpsl-heatmap"
      name="Hyperliquid TP/SL heatmap"
      description="See where resting take-profit and stop-loss trigger orders cluster around the live Hyperliquid bid and ask, streamed over Quicknode gRPC."
      chain={{ name: 'Hyperliquid', network: 'Mainnet', color: '#97fce4' }}
      products={['Hyperliquid gRPC']}
      sourceUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/hyperliquid-tpsl-heatmap"
      width="full"
      intro={false}
    >
      <App />
    </QnAppShell>
  </React.StrictMode>
);
