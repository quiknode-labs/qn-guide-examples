"use client"
import React, { useEffect, useState } from 'react';
import { QnErrorState, QnMetric } from '@/qn-kit/react';

export interface BalanceProps {
  walletAddress: string;
}

const Balance = ({ walletAddress }: BalanceProps) => {
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!walletAddress) return;
    const fetchBalance = async () => {
      try {
        const response = await fetch(`/api/wallet/balance?walletAddress=${walletAddress}`);
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        const data = await response.json();
        setBalance(data.solBalance);
      } catch (error) {
        setError('Failed to fetch balance');
        console.error("Error fetching balance:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBalance();
  }, [walletAddress]);

  if (error) return <QnErrorState title="Couldn't load the SOL balance" error={error} />;

  return (
    <QnMetric
      label="SOL balance"
      value={loading ? <span className="qn-skeleton" style={{ display: 'inline-block', width: 140, height: 36 }} /> : balance?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      unit={loading ? undefined : "SOL"}
      meta={<>From <code className="qn-mono">getBalance</code></>}
    />
  );
};

export default Balance;
