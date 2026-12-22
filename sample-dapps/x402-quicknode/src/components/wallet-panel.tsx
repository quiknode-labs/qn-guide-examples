"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Droplets, Shield, Wallet } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { erc20Abi, formatUnits } from "viem";
import { baseSepolia } from "viem/chains";
import { useAccount, useReadContract } from "wagmi";
import { USDC_CONTRACT_ADDRESS, USDC_DECIMALS } from "@/lib/constants";
import { requestDrip } from "@/lib/x402";
import { StatusDot } from "./status-dot";
import { QnAddress, QnAlert } from "@/qn-kit/react";

type WalletPanelProps = {
  jwt: string | null;
  isAuthenticated: boolean;
  isAuthenticating: boolean;
  authError: string | null;
  accountId: string | null;
  expiresAt: Date | null;
  onAuthenticate: () => Promise<void>;
};

function truncateAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function WalletPanel({
  jwt,
  isAuthenticated,
  isAuthenticating,
  authError,
  accountId,
  expiresAt,
  onAuthenticate,
}: WalletPanelProps) {
  const { address, isConnected } = useAccount();
  const [isDripping, setIsDripping] = useState(false);
  const [dripError, setDripError] = useState<string | null>(null);
  const [dripTxHash, setDripTxHash] = useState<string | null>(null);

  // Clear faucet state when wallet address changes
  useEffect(() => {
    setDripTxHash(null);
    setDripError(null);
  }, [address]);

  const { data: usdcBalance, refetch: refetchBalance } = useReadContract({
    address: USDC_CONTRACT_ADDRESS,
    abi: erc20Abi,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    chainId: baseSepolia.id,
    query: { enabled: !!address },
  });

  const handleDrip = useCallback(async () => {
    if (!jwt) return;
    setIsDripping(true);
    setDripError(null);
    try {
      const result = await requestDrip(jwt);
      setDripTxHash(result.transactionHash);
      setTimeout(() => void refetchBalance(), 5000);
    } catch (error) {
      setDripError(error instanceof Error ? error.message : "Faucet request failed.");
    } finally {
      setIsDripping(false);
    }
  }, [jwt, refetchBalance]);

  if (!isConnected) return null;

  const formattedBalance =
    usdcBalance !== undefined ? formatUnits(usdcBalance, USDC_DECIMALS) : "—";

  return (
    <Card variant="white">
      <Card.Content className="gap-3">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="qn-label qn-label--muted">Wallet</span>
            {isAuthenticated ? (
              <StatusDot variant="active" label="Authenticated" />
            ) : (
              <StatusDot variant="inactive" label="Not authenticated" />
            )}
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            <div className="flex items-center gap-2 rounded-sm border border-border px-3 py-2">
              <Wallet className="h-3.5 w-3.5 shrink-0 text-muted-foreground" strokeWidth={1.6} aria-label="Address" />
              <span className="font-mono text-sm text-foreground">
                {address ? truncateAddress(address) : "—"}
              </span>
            </div>
            <div className="flex items-center gap-2 rounded-sm border border-border px-3 py-2">
              <Droplets className="h-3.5 w-3.5 shrink-0 text-muted-foreground" strokeWidth={1.6} aria-label="Testnet USDC balance" />
              <span className="font-mono text-sm text-foreground">
                {formattedBalance} USDC
              </span>
            </div>
          </div>

          {!isAuthenticated && (
            <div className="flex flex-col gap-3">
              <QnAlert
                tone="info"
                title="Sign in to get a session token"
                action={
                  <Button
                    onClick={onAuthenticate}
                    disabled={isAuthenticating}
                  >
                    <Shield className="h-4 w-4" strokeWidth={1.6} />
                    {isAuthenticating ? "Signing..." : "Authenticate with SIWE"}
                  </Button>
                }
              >
                <p>
                  Signing authenticates you via{" "}
                  <a
                    href="https://login.xyz"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="qn-inline-link"
                  >
                    Sign-In with Ethereum (SIWE)
                  </a>
                  . No tokens are spent: it only proves wallet ownership to get a
                  session token for API access.
                </p>
              </QnAlert>
            </div>
          )}

          {isAuthenticated && (
            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="secondary"
                onClick={handleDrip}
                disabled={isDripping}
              >
                <Droplets className="h-4 w-4" strokeWidth={1.6} />
                {isDripping ? "Requesting..." : "Get testnet USDC"}
              </Button>
              {accountId && (
                <span className="font-mono text-[13px] text-muted-foreground">
                  {accountId}
                </span>
              )}
            </div>
          )}

          {authError && (
            <QnAlert tone="destructive" title="Authentication failed">
              <p className="truncate" title={authError}>
                {authError.length > 120
                  ? `${authError.slice(0, 120)}...`
                  : authError}
              </p>
            </QnAlert>
          )}

          {dripError && (
            <QnAlert tone="destructive" title="Faucet request failed">
              <p>{dripError}</p>
              {dripError.includes("already") && (
                <p className="mt-1">
                  Try{" "}
                  <a
                    href="https://faucet.circle.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="qn-inline-link"
                  >
                    faucet.circle.com
                  </a>{" "}
                  for additional testnet USDC.
                </p>
              )}
            </QnAlert>
          )}

          {dripTxHash && (
            <p className="flex items-center gap-2 text-[13px] text-muted-foreground">
              Faucet tx
              <QnAddress value={dripTxHash} href={`https://sepolia.basescan.org/tx/${dripTxHash}`} />
            </p>
          )}

          {isAuthenticated && expiresAt && (
            <p className="text-[13px] text-muted-foreground">
              Session expires: {expiresAt.toLocaleTimeString()}
            </p>
          )}
        </div>
      </Card.Content>
    </Card>
  );
}
