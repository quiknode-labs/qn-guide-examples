import React from 'react';
import '../qn-kit/index.css'
import './globals.css'
import Navbar from './components/Navbar';
import { Web3Modal } from '../context/web3modal';
import { QnAppShell, QnConfigNotice, QnThemeScript } from '../qn-kit/react';

export const metadata = {
  title: 'EVM token factory · Quicknode sample app',
  description: 'Create your own ERC-20 token from a factory contract on Sepolia or Holesky, in one transaction.'
}

// What context/web3modal.tsx needs before it can start (it throws without them).
// Only the variable names reach the page, never the values.
const RPC_ENV = ['NEXT_PUBLIC_SEPOLIA_RPC_URL', 'NEXT_PUBLIC_HOLESKY_RPC_URL', 'NEXT_PUBLIC_MAINNET_RPC_URL'];

function missingConfig() {
  const missing: string[] = [];
  const projectId = process.env.NEXT_PUBLIC_PROJECT_ID ?? '';
  if (!/^[a-f0-9]{32}$/i.test(projectId)) missing.push('NEXT_PUBLIC_PROJECT_ID');
  const hasRpc = RPC_ENV.some((name) => {
    const url = process.env[name];
    return url && !url.includes('RPC_URL');
  });
  if (!hasRpc) missing.push('NEXT_PUBLIC_SEPOLIA_RPC_URL');
  return missing;
}

const shell = {
  appId: 'evm-token-factory',
  name: 'EVM token factory',
  description: 'Create your own ERC-20 token from a factory contract: pick a name, symbol and supply, then sign one transaction.',
  chain: { name: 'Ethereum', network: 'Sepolia', color: '#627eea' },
  products: ['Core RPC'],
  guideUrl: 'https://www.quicknode.com/guides/ethereum-development/dapps/how-to-create-an-evm-token-factory-dapp',
  sourceUrl: 'https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/evm-token-factory',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const missing = missingConfig();

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <QnThemeScript />
      </head>
      <body>
        {missing.length ? (
          // Without these, context/web3modal.tsx can't start Web3Modal, so show the setup steps instead of the app.
          <QnAppShell {...shell}>
            <QnConfigNotice
              missing={missing}
              title="Add an RPC URL and a WalletConnect project ID to run this app"
              docsUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/evm-token-factory#set-environment-variables"
            >
              <p>
                Copy <code className="qn-mono">.env.example</code> to <code className="qn-mono">.env.local</code> and set{' '}
                {missing.map((name, i) => (
                  <span key={name}>
                    {i ? ' and ' : ''}
                    <code className="qn-mono">{name}</code>
                  </span>
                ))}{' '}
                (your 32-character WalletConnect project ID, and a Quicknode endpoint URL for each chain you use). Then restart the dev server.
              </p>
            </QnConfigNotice>
          </QnAppShell>
        ) : (
          <Web3Modal>
            <QnAppShell {...shell} headerAction={<Navbar />}>
              {children}
            </QnAppShell>
          </Web3Modal>
        )}
      </body>
    </html>
  );
}
