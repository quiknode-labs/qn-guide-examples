"use client"
import { useState } from 'react';
import { useWeb3ModalProvider, useWeb3ModalAccount } from '@web3modal/ethers/react';
import { CHAINS } from './utils/ethereum';
import { BrowserProvider, ethers } from 'ethers';
import ConnectButton from './components/Connect';
import { QnAddress, QnAlert, QnErrorState, QnMetric } from '../qn-kit/react';

// Chains with a deployed factory (app/utils/ethereum.ts), for the panel beside the form.
const FACTORY_CHAINS = [
  { id: 11155111, name: 'Sepolia' },
  { id: 17000, name: 'Holesky' },
];

export default function Home() {
  const [tokenName, setTokenName] = useState('');
  const [tokenSymbol, setTokenSymbol] = useState('');
  const [tokenAmount, setTokenAmount] = useState('');
  const [transactionStatus, setTransactionStatus] = useState('');
  const [contractAddress, setContractAddress] = useState('');
  const [explorerUrl, setExplorerUrl] = useState('');
  const [isTokenCreated, setIsTokenCreated] = useState(false);
  const [isCreatingToken, setIsCreatingToken] = useState(false);
  const { chainId, isConnected } = useWeb3ModalAccount();
  const { walletProvider } = useWeb3ModalProvider();

  const handleCreateToken = async () => {
    if (!isConnected) throw Error('User disconnected');

    if (!walletProvider) {
      throw new Error('Wallet provider is undefined');
    }

    setIsCreatingToken(true);
    const ethersProvider = new BrowserProvider(walletProvider);
    const decoder = ethers.AbiCoder.defaultAbiCoder();
    const signer = await ethersProvider.getSigner();
    const signerAddress = signer.address;

    setTransactionStatus('Waiting for transaction...');
    try {
        const response = await fetch('/api/evm/createToken', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                chainId,
                signerAddress,
                tokenName,
                tokenSymbol,
                tokenAmount
            }),
        });

        if (!response.ok) throw new Error('Network response was not ok');

        const data = await response.json();
        const chainConfig = CHAINS[chainId ?? 1];
        const populateTxn = await signer.populateTransaction(data.apiResponse)
        const send = await signer.sendTransaction(populateTxn)
        await send.wait()
        const receipt = await ethersProvider.getTransactionReceipt(send.hash)
        const tokenAddressLogs = receipt?.logs[3].topics[1] as string;
        const tokenAddress = decoder.decode(['address'], tokenAddressLogs)[0]
        setExplorerUrl(chainConfig.explorerUrl)
        setContractAddress(tokenAddress)
        setTransactionStatus('Token creation successful!');
        setIsTokenCreated(true);
    } catch (error) {
        console.error('Error:', error);
        setTransactionStatus('Failed to create token');
    } finally {
        setIsCreatingToken(false);
    }
};

  const handleResetForm = () => {
    setTokenName('');
    setTokenSymbol('');
    setTokenAmount('');
    setTransactionStatus('');
    setContractAddress('');
    setExplorerUrl('');
    setIsTokenCreated(false);
    setIsCreatingToken(false);
  };

  const failed = transactionStatus === 'Failed to create token';

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <section className="qn-card qn-card--app" aria-labelledby="factory-title">
        <div className="qn-card__header">
          <h2 id="factory-title" className="qn-card__title">ERC-20 token factory</h2>
          <p className="qn-card__description">
            The factory contract deploys your token and mints the whole supply to your wallet.
          </p>
        </div>
        <div className="qn-card__content">
          {!isTokenCreated ? (
            <div className="grid gap-5">
              {!isConnected && (
                <QnAlert tone="info" title="Connect your wallet to create a token" action={<ConnectButton variant="secondary" />}>
                  <p>Use a wallet on Sepolia or Holesky with some test ETH for gas. The <a className="qn-inline-link" href="https://faucet.quicknode.com/" target="_blank" rel="noreferrer">Quicknode faucet</a> has it.</p>
                </QnAlert>
              )}
              {failed && <QnErrorState title="The token wasn't created" error={transactionStatus} />}
              <div className="qn-field">
                <label htmlFor="tokenName" className="qn-field__label">Token name</label>
                <input
                  id="tokenName"
                  type="text"
                  value={tokenName}
                  onChange={(e) => setTokenName(e.target.value)}
                  className="qn-input"
                  placeholder="Enter token name"
                />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="qn-field">
                  <label htmlFor="tokenSymbol" className="qn-field__label">Token symbol</label>
                  <input
                    id="tokenSymbol"
                    type="text"
                    value={tokenSymbol}
                    onChange={(e) => setTokenSymbol(e.target.value)}
                    className="qn-input"
                    placeholder="Enter token symbol"
                  />
                </div>
                <div className="qn-field">
                  <label htmlFor="tokenAmount" className="qn-field__label">Token amount</label>
                  <input
                    id="tokenAmount"
                    type="number"
                    value={tokenAmount}
                    onChange={(e) => setTokenAmount(e.target.value)}
                    className="qn-input"
                    placeholder="Enter amount to be minted"
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={handleCreateToken}
                  className="qn-btn qn-btn--default"
                  disabled={!isConnected || isCreatingToken}
                  aria-busy={isCreatingToken}
                >
                  {(!failed && transactionStatus) || 'Create token'}
                </button>
                {isCreatingToken && (
                  <span className="text-[13px] text-muted-foreground">Confirm the transaction in your wallet, then wait for it to be mined.</span>
                )}
              </div>
            </div>
          ) : (
            <div className="grid gap-5">
              <QnAlert tone="success" title="Token created">
                <p>{transactionStatus}</p>
              </QnAlert>
              <div className="qn-metrics">
                <QnMetric label="Name" value={tokenName} />
                <QnMetric label="Symbol" value={tokenSymbol} />
                <QnMetric label="Supply" value={tokenAmount} />
              </div>
              <div className="grid gap-2">
                <span className="qn-label qn-label--muted">Contract address</span>
                <QnAddress value={contractAddress} href={`${explorerUrl}/address/${contractAddress}`} />
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => window.open(`${explorerUrl}/address/${contractAddress}`, '_blank')}
                  className="qn-btn qn-btn--default"
                >
                  View on explorer
                </button>
                <button
                  onClick={handleResetForm}
                  className="qn-btn qn-btn--secondary"
                >
                  Create new token
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <aside className="qn-card qn-card--app" aria-labelledby="contracts-title">
        <div className="qn-card__header">
          <h2 id="contracts-title" className="qn-card__title">Factory contracts</h2>
          <p className="qn-card__description">
            Deployed from <code className="qn-mono">contracts/src/Factory.sol</code>. Deploy your own and set its address in <code className="qn-mono">app/utils/ethereum.ts</code>.
          </p>
        </div>
        <div className="qn-card__content">
          <dl className="grid gap-4">
            {FACTORY_CHAINS.map(({ id, name }) => (
              <div key={id} className="grid gap-1">
                <dt className="qn-label qn-label--muted">
                  {name}
                  {chainId === id ? ' · connected' : ''}
                </dt>
                <dd>
                  <QnAddress value={CHAINS[id].factoryAddress} href={`${CHAINS[id].explorerUrl}/address/${CHAINS[id].factoryAddress}`} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </aside>
    </div>
  );
}
