"use client";

import React, { useState, useEffect } from "react";
import { useAccount } from "wagmi";
import {
  Box,
  Button,
  Flex,
  Progress,
  NumberInput,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { QnAlert, QnEmptyState } from "@/qn-kit/react";
import { Header } from "./Header";
import { formatEther } from "viem";
import { useStakingContract } from "../hooks/useStakingContract";
import { useRiskCheck } from "../hooks/useRiskCheck";

// Define the RiskCheckResult interface (move this to a shared types file if needed)
interface RiskCheckResult {
  riskScore: bigint | null;
  errorCode?: string;
  errorMessage?: string;
}

export function StakingForm() {
  const { address, isConnected } = useAccount();
  const {
    stakedBalance,
    riskScore,
    riskThreshold,
    isPending,
    canStake,
    isStaking,
    isWithdrawing,
    stake,
    withdraw,
    refetch: refetchStakingData,
  } = useStakingContract();

  const {
    checkRiskScore,
    isLoading: isCheckingApi,
    error: apiError,
  } = useRiskCheck();

  const [stakeAmount, setStakeAmount] = useState<string | undefined>("");
  const [withdrawAmount, setWithdrawAmount] = useState<string | undefined>("");
  const [notification, setNotification] = useState<{
    message: string;
    type: "success" | "error";
    errorCode?: string;
  } | null>(null);

  // Refetch data after actions or periodically
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;

    if (address) {
      // Initial fetch on mount or address change
      refetchStakingData();

      // Poll every 10 seconds to catch updates (e.g., risk score from Chainlink)
      interval = setInterval(() => {
        refetchStakingData();
      }, 10000); // Adjust polling interval as needed
    }

    return () => {
      if (interval) clearInterval(interval); // Cleanup on unmount
    };
  }, [address, refetchStakingData]);

  // Handle risk check
  const handleCheckRisk = async () => {
    if (!address) return;

    try {
      setNotification(null);
      const result: RiskCheckResult = await checkRiskScore(address);

      if (result.riskScore !== null) {
        setNotification({
          message: "Risk assessment completed successfully! Updating soon...",
          type: "success",
        });
        await refetchStakingData();
      } else {
        // Display error with code and message
        setNotification({
          message: result.errorMessage || "Error checking risk score.",
          type: "error",
          errorCode: result.errorCode,
        });
      }
    } catch (error) {
      console.error("Error checking risk:", error);
      setNotification({
        message: "Error checking risk score. Please try again.",
        type: "error",
        errorCode: "UNKNOWN_ERROR",
      });
    }
  };

  // Handle staking
  const handleStake = async (amount: string) => {
    try {
      setNotification(null);
      await stake(amount);
      setNotification({
        message: `Successfully staked ${amount} ETH`,
        type: "success",
      });
      setStakeAmount(""); // Clear input
      await refetchStakingData(); // Update balance
    } catch (error) {
      console.error("Staking error:", error);
      setNotification({
        message: "Staking failed. Please try again.",
        type: "error",
      });
    }
  };

  // Handle withdrawal
  const handleWithdraw = async (amount: string) => {
    try {
      setNotification(null);
      await withdraw(amount);
      setNotification({
        message: `Successfully withdrew ${amount} ETH`,
        type: "success",
      });
      setWithdrawAmount(""); // Clear input
      await refetchStakingData(); // Update balance
    } catch (error) {
      console.error("Withdrawal error:", error);
      setNotification({
        message: "Withdrawal failed. Please try again.",
        type: "error",
      });
    }
  };

  if (!isConnected) {
    return (
      <QnEmptyState
        title="Welcome to risk-based staking"
        description="Please connect your wallet to continue. You'll check your wallet's risk score first; staking opens once it meets the contract's threshold."
        action={<Header variant="secondary" size="sm" />}
      />
    );
  }

  const hasRiskScore = riskScore && Number(riskScore) > 0;
  const formattedBalance =
    stakedBalance && typeof stakedBalance === "string"
      ? formatEther(BigInt(stakedBalance))
      : "0";
  const riskScoreValue = riskScore ? Number(riskScore) : 0;
  // Pass and fail colours are the kit's up/down tokens.
  const verdictColor = canStake ? "var(--qn-up)" : "var(--qn-down)";

  return (
    <Stack gap="lg">
      {notification && (
        <QnAlert
          tone={notification.type === "success" ? "success" : "destructive"}
          title={notification.message}
          action={
            <button
              type="button"
              className="qn-btn qn-btn--ghost qn-btn--size-xs"
              onClick={() => setNotification(null)}
            >
              Dismiss
            </button>
          }
        >
          {notification.errorCode && (
            <p>
              Error code: <code className="qn-mono">{notification.errorCode}</code>
            </p>
          )}
        </QnAlert>
      )}

      <section className="qn-section" aria-labelledby="stake-title">
        <div className="qn-section__head">
          <div>
            <h2 id="stake-title" className="qn-section__title">Stake ETH securely</h2>
            <p className="qn-section__desc">Risk scores come from the Risk Assessment API, written onchain by Chainlink Functions.</p>
          </div>
        </div>

        <Stack gap="lg">
          {/* Risk Score Section */}
          <div className="qn-card qn-card--app">
            <Stack gap="md">
              <Title order={4}>Wallet risk assessment</Title>

              {hasRiskScore ? (
                <Box>
                  <Flex justify="space-between" align="center" mb="xs">
                    <Text>Your risk score</Text>
                    <Text size="lg" ff="monospace" c={verdictColor}>
                      {riskScoreValue}/100
                    </Text>
                  </Flex>

                  <Progress
                    value={riskScoreValue}
                    color={verdictColor}
                    size="sm"
                    mb="xs"
                    radius="xs"
                  />

                  <Flex justify="space-between" mb="md">
                    <Text size="sm" c="dimmed">
                      High risk
                    </Text>
                    <Text size="sm" c="dimmed">
                      Low risk
                    </Text>
                  </Flex>

                  <Text size="sm" c="dimmed" mb="md">
                    Minimum score threshold: <span className="qn-mono">{Number(riskThreshold)}</span>
                  </Text>

                  <Box mb="lg">
                    <span className={`qn-badge ${canStake ? "qn-badge--success" : "qn-badge--destructive"}`}>
                      {canStake
                        ? "Your wallet is eligible to stake"
                        : "Your wallet does not meet the minimum safety threshold"}
                    </span>
                  </Box>

                  <Button
                    variant="outline"
                    onClick={handleCheckRisk}
                    loading={isCheckingApi || Boolean(isPending)}
                    disabled={Boolean(isPending)}
                    fullWidth
                  >
                    {isPending ? "Check pending..." : "Re-check risk score"}
                  </Button>
                </Box>
              ) : (
                <Flex direction="column" align="flex-start" gap="md">
                  <Text c="dimmed">
                    Before staking, we need to verify your wallet&apos;s risk
                    profile. This helps ensure the security of our staking pool.
                  </Text>
                  <Button
                    onClick={handleCheckRisk}
                    loading={isCheckingApi || Boolean(isPending)}
                    disabled={Boolean(isPending)}
                  >
                    {isPending
                      ? "Check pending..."
                      : "Check my wallet risk score"}
                  </Button>
                </Flex>
              )}
            </Stack>
          </div>

          {/* Staking Section */}
          <div className="qn-card qn-card--app">
            <Stack gap="md">
              <Flex justify="space-between" align="center" wrap="wrap" gap="sm">
                <Title order={4}>Staking dashboard</Title>
                <Text>
                  <span className="qn-label qn-label--muted">Balance</span>{" "}
                  <span className="qn-mono">{formattedBalance} ETH</span>
                </Text>
              </Flex>

              <Flex gap="md" wrap="wrap">
                {/* Stake Form */}
                <Box style={{ flexGrow: 1, flexBasis: 260, minWidth: 0 }}>
                  <div className="qn-card qn-card--app">
                    <Text size="md" mb="md">
                      Stake ETH
                    </Text>
                    <Stack>
                      <NumberInput
                        value={stakeAmount}
                        onChange={(value) => setStakeAmount(value?.toString())}
                        placeholder="Amount in ETH"
                        aria-label="Amount to stake, in ETH"
                        min={0}
                        step={0.01}
                        disabled={!canStake || isStaking}
                      />
                      <Button
                        onClick={() => handleStake(stakeAmount || "0")}
                        disabled={!canStake || !stakeAmount || isStaking}
                        loading={isStaking}
                        fullWidth
                      >
                        Stake now
                      </Button>
                    </Stack>
                  </div>
                </Box>

                {/* Withdraw Form */}
                <Box style={{ flexGrow: 1, flexBasis: 260, minWidth: 0 }}>
                  <div className="qn-card qn-card--app">
                    <Text size="md" mb="md">
                      Withdraw ETH
                    </Text>
                    <Stack>
                      <NumberInput
                        value={withdrawAmount}
                        onChange={(value) =>
                          setWithdrawAmount(value?.toString())
                        }
                        placeholder="Amount in ETH"
                        aria-label="Amount to withdraw, in ETH"
                        min={0}
                        max={Number(formattedBalance)}
                        step={0.01}
                        disabled={!Number(stakedBalance) || isWithdrawing}
                      />
                      <Button
                        onClick={() => handleWithdraw(withdrawAmount || "0")}
                        disabled={
                          !Number(stakedBalance) ||
                          !withdrawAmount ||
                          isWithdrawing
                        }
                        loading={isWithdrawing}
                        variant="outline"
                        fullWidth
                      >
                        Withdraw
                      </Button>
                    </Stack>
                  </div>
                </Box>
              </Flex>
            </Stack>
          </div>
        </Stack>
      </section>
    </Stack>
  );
}
