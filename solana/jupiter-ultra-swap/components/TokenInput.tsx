"use client";

import { TokenSelector } from "./TokenSelector";
import type { Token } from "@/lib/types";

interface TokenInputProps {
  label: string;
  token: Token | null;
  amount: string;
  balance?: number;
  tokens: Token[];
  onTokenSelect: (token: Token) => void;
  onAmountChange: (amount: string) => void;
  disabled?: boolean;
  readOnly?: boolean;
}

export function TokenInput({
  label,
  token,
  amount,
  balance,
  tokens,
  onTokenSelect,
  onAmountChange,
  disabled = false,
  readOnly = false,
}: TokenInputProps) {
  const handleMaxClick = () => {
    if (balance !== undefined && balance > 0) {
      onAmountChange(balance.toString());
    }
  };

  return (
    <div className="qn-field">
      <div className="flex items-center justify-between gap-3">
        <label className="qn-field__label" htmlFor={`amount-${label}`}>{label}</label>
        {balance !== undefined && token && (
          <div className="text-[13px] text-muted-foreground">
            Balance:{" "}
            <button
              type="button"
              onClick={!readOnly && balance > 0 && !disabled ? handleMaxClick : undefined}
              disabled={readOnly || balance <= 0 || disabled}
              className={`font-mono ${
                !readOnly && balance > 0 && !disabled
                  ? "cursor-pointer text-foreground underline decoration-[var(--qn-link-rule)] underline-offset-4 hover:decoration-current"
                  : "cursor-default text-muted-foreground"
              }`}
              title={!readOnly && balance > 0 && !disabled ? "Use the full balance" : undefined}
            >
              {balance.toFixed(6)}
            </button>
          </div>
        )}
      </div>
      <div className="flex gap-2">
        <div className="relative min-w-0 flex-1">
          <input
            id={`amount-${label}`}
            type="text"
            inputMode="decimal"
            placeholder="0.0"
            value={amount}
            onChange={(e) => {
              const value = e.target.value;
              // Allow numbers and decimal point
              if (value === "" || /^\d*\.?\d*$/.test(value)) {
                onAmountChange(value);
              }
            }}
            disabled={disabled || readOnly}
            readOnly={readOnly}
            className="qn-input pr-10 font-mono tabular-nums"
          />
          {!readOnly && amount && amount.length > 0 && (
            <button
              type="button"
              onClick={() => onAmountChange("")}
              disabled={disabled}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Clear amount"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          )}
        </div>
        <TokenSelector
          tokens={tokens}
          selectedToken={token}
          onSelect={onTokenSelect}
          disabled={disabled}
        />
      </div>
    </div>
  );
}

