"use client";
import { IconChevronDown } from "../../qn-kit/react";
import {
  Form,
  FormControl,
  FormMessage,
  FormField
} from "@radix-ui/react-form";
import { useState, useEffect, useContext, useCallback } from "react";
import {
  formatUsdPrice,
  WRAPPED_SOL_ADDRESS
} from "@/utils/solana/price";
import { SelectedWalletAccountContext } from "@/context/SelectedWalletAccountContext";
import { PRIORITY_FEE_BUFFER, STAKE_PROGRAM } from "@/utils/constants";
import { useIsWalletConnected } from "@/hooks/useIsWalletConnected";
import { WalletConnectButton } from "../WalletConnectButton";
import { WalletDisconnectButton } from "../WalletDisconnectButton";
import { StakeAccountsTable } from "./StakeAccountsTable";
import { GetStakeAccountResponse } from "@/utils/solana/stake/get-stake-accounts";
import { WalletHeader } from "./WalletHeader";
import { ValidatorInfo } from "./ValidatorInfo";
import { StakeButton } from "./StakeButton";
import { FeaturesList } from "./FeaturesList";
import { install } from "@solana/webcrypto-ed25519-polyfill";
install();
export function StakingForm() {
  const [selectedWalletAccount] = useContext(SelectedWalletAccountContext);
  const [balance, setBalance] = useState<number>(0);
  const [solPrice, setSolPrice] = useState<number | null>(null);
  const [stakeAmount, setStakeAmount] = useState<string>("");
  const [formattedStakeAmount, setFormattedStakeAmount] = useState<string>("");
  const [stakeAccounts, setStakeAccounts] = useState<GetStakeAccountResponse[]>(
    []
  );
  const isConnected = useIsWalletConnected();
  const apy = "7.58%";
  const [showStakeAccounts, setShowStakeAccounts] = useState(true);

  useEffect(() => {
    if (!isConnected) {
      setBalance(0);
      setStakeAccounts([]);
    }
  }, [isConnected]);

  useEffect(() => {
    if (!selectedWalletAccount) {
      setBalance(0);
      setStakeAccounts([]);
      return;
    }

    // Fetch balance
    fetch(`/api/balance?address=${selectedWalletAccount.address}`)
      .then((res) => res.json())
      .then((data) => {
        setBalance(parseFloat(data.solBalance));
      })
      .catch((error) => console.error("Failed to fetch balance:", error));

    // Fetch stake accounts
    fetch(`/api/stake/fetch?owner=${selectedWalletAccount.address}`)
      .then((res) => res.json())
      .then((data) => {
        setStakeAccounts(data.stakeAccounts || []);
      })
      .catch((error) =>
        console.error("Failed to fetch stake accounts:", error)
      );
  }, [selectedWalletAccount]);

  useEffect(() => {
    const fetchPrice = async () => {
      try {
        const response = await fetch("/api/price");
        if (!response.ok) {
          throw new Error(`Failed to fetch price: ${response.status}`);
        }
        const priceData = await response.json();
        const price = priceData?.[WRAPPED_SOL_ADDRESS]?.usdPrice;
        setSolPrice(Number.isFinite(price) && price > 0 ? price : null);
      } catch (error) {
        setSolPrice(null);
        console.error("Failed to fetch SOL price:", error);
      }
    };

    fetchPrice();
    const interval = setInterval(fetchPrice, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleInputChange = (value: string) => {
    // Remove non-digit and non-decimal characters
    let cleanValue = value.replace(/[^\d.]/g, "");

    // Handle special case where input starts with decimal
    if (cleanValue.startsWith(".")) {
      cleanValue = "0" + cleanValue;
    }

    // Split into integer and decimal parts
    const parts = cleanValue.split(".");

    // Handle integer part
    let integerPart = parts[0];
    // Remove leading zeros unless it's just "0"
    integerPart = integerPart === "0" ? "0" : integerPart.replace(/^0+/, "");
    // Limit to 7 digits
    integerPart = integerPart.slice(0, 7);

    // Handle decimal part (keep only first decimal point)
    let decimalPart = "";
    if (parts.length > 1) {
      // Limit decimal places to 2
      decimalPart = parts[1].slice(0, 2);
    }

    // Combine parts, ensuring decimal point is preserved when there's a decimal part
    cleanValue =
      parts.length > 1 ? `${integerPart}.${decimalPart}` : integerPart;

    // Set the raw value (without commas)
    setStakeAmount(cleanValue);

    // Format with commas for display, preserving decimal part
    const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    const formattedValue =
      parts.length > 1
        ? `${formattedInteger}.${decimalPart}`
        : formattedInteger;
    setFormattedStakeAmount(formattedValue || "0");
  };

  const handleMaxClick = useCallback(() => {
    let max = balance - STAKE_PROGRAM.STAKE_ACCOUNT_RENT - PRIORITY_FEE_BUFFER;
    if (max < 0) {
      max = 0;
    }
    const maxWithPrecision = Math.floor(max * 100) / 100;
    const formattedBalance = maxWithPrecision.toFixed(2);
    const [integerPart, decimalPart] = formattedBalance.split(".");
    const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    const formattedValue = decimalPart
      ? `${formattedInteger}.${decimalPart}`
      : formattedInteger;
    setStakeAmount(formattedBalance); // Store raw value
    setFormattedStakeAmount(formattedValue); // Store formatted value for display
  }, [balance]);

  const resetFormAndRefreshBalance = useCallback(() => {
    setStakeAmount("");
    setFormattedStakeAmount("");

    // Refresh balance if wallet is connected
    if (selectedWalletAccount) {
      fetch(`/api/balance?address=${selectedWalletAccount.address}`)
        .then((res) => res.json())
        .then((data) => {
          setBalance(parseFloat(data.solBalance));
        })
        .catch((error) => console.error("Failed to fetch balance:", error));

      fetch(`/api/stake/fetch?owner=${selectedWalletAccount.address}`)
        .then((res) => res.json())
        .then((data) => {
          setStakeAccounts(data.stakeAccounts || []);
        });
    }
  }, [selectedWalletAccount]);
  const stakeSol = parseFloat(stakeAmount);
  const inSufficientBalance =
    stakeSol > balance - STAKE_PROGRAM.STAKE_ACCOUNT_RENT - PRIORITY_FEE_BUFFER;

  return (
    <section className="qn-card qn-card--app" aria-label="Stake SOL">
      <div className="grid gap-5">
        {isConnected && (
          <>
            {/* Wallet Balance Header */}
            <div className="flex items-center justify-between">
              <WalletHeader
                address={selectedWalletAccount?.address}
                balance={balance}
              />
            </div>

            <hr className="m-0 border-0 border-t border-border" />

            {/* Staking Input Section */}
            <Form id="stakeForm">
              <FormField name="stakeAmount" className="qn-field">
                <label className="qn-field__label" htmlFor="stakeAmount">
                  Amount to stake
                </label>
                <div className="relative w-full">
                  <FormControl asChild>
                    <input
                      id="stakeAmount"
                      name="stakeAmount"
                      type="text"
                      inputMode="decimal"
                      value={formattedStakeAmount}
                      onChange={(e) =>
                        handleInputChange(e.target.value.replace(/,/g, ""))
                      }
                      className="qn-input h-16 pr-32 font-mono text-3xl tabular-nums"
                      placeholder="0.00"
                      aria-label="Stake Amount"
                    />
                  </FormControl>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                    <span className="qn-mono text-muted-foreground">SOL</span>
                    {selectedWalletAccount && balance > 0 && (
                      <button
                        type="button"
                        onClick={handleMaxClick}
                        className="qn-btn qn-btn--secondary qn-btn--size-xs"
                      >
                        Max
                      </button>
                    )}
                  </div>
                </div>
                <FormMessage match="valueMissing" className="qn-field__error">
                  Please enter an amount
                </FormMessage>
                <FormMessage match="typeMismatch" className="qn-field__error">
                  Please enter a valid number
                </FormMessage>
                <span className="qn-field__hint">
                  {solPrice === null ? "USD estimate unavailable" : `≈ ${formatUsdPrice(stakeAmount, solPrice)}`}
                </span>
              </FormField>
            </Form>

            {/* Validator Info */}
            <ValidatorInfo apy={apy} />
          </>
        )}

        {/* Features */}
        <FeaturesList />

        {/* Stake Button */}
        {isConnected && selectedWalletAccount ? (
          <div className="grid gap-2">
            <StakeButton
              account={selectedWalletAccount}
              stakeAmount={stakeAmount}
              onSuccess={resetFormAndRefreshBalance}
              inSufficientBalance={inSufficientBalance}
            />
            <WalletDisconnectButton />
          </div>
        ) : (
          <WalletConnectButton />
        )}

        {/* Stake Accounts Table */}
        {stakeAccounts.length > 0 && (
          <>
            <hr className="m-0 border-0 border-t border-border" />
            <button
              type="button"
              className="flex items-center gap-2 border-0 bg-transparent p-0 text-left text-foreground cursor-pointer"
              aria-expanded={showStakeAccounts}
              onClick={() => setShowStakeAccounts(!showStakeAccounts)}
            >
              <span className="text-base">Your Stake Accounts</span>
              <IconChevronDown
                size={16}
                style={{
                  transform: showStakeAccounts
                    ? "rotate(0deg)"
                    : "rotate(-90deg)",
                  transition: "transform 0.2s ease"
                }}
              />
            </button>
            {showStakeAccounts && (
              <StakeAccountsTable
                stakeAccounts={stakeAccounts}
                key={stakeAccounts.length}
              />
            )}
          </>
        )}
      </div>
    </section>
  );
}
