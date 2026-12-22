import {
  isWalletStandardError,
  WALLET_STANDARD_ERROR__FEATURES__WALLET_ACCOUNT_CHAIN_UNSUPPORTED,
  WALLET_STANDARD_ERROR__FEATURES__WALLET_ACCOUNT_FEATURE_UNIMPLEMENTED,
  WALLET_STANDARD_ERROR__FEATURES__WALLET_FEATURE_UNIMPLEMENTED
} from "@wallet-standard/core";
import React from "react";

export const NO_ERROR = Symbol();

export class ValidatorStakingError extends Error {
  constructor(
    message: string,
    public readonly code?: string,
    public readonly details?: Record<string, any>
  ) {
    super(message);
    this.name = "ValidatorStakingError";
  }
}

// Custom error factory functions for common staking scenarios
export const createStakingError = {
  insufficientBalance: (required: string, actual: string) =>
    new ValidatorStakingError(
      `Insufficient balance for staking. Required: ${required}, Available: ${actual}`,
      "INSUFFICIENT_BALANCE",
      { required, actual }
    ),

  invalidValidator: (address: string) =>
    new ValidatorStakingError(
      `Invalid validator address: ${address}`,
      "INVALID_VALIDATOR",
      { address }
    ),

  stakingFailed: (reason: string) =>
    new ValidatorStakingError(
      `Staking operation failed: ${reason}`,
      "STAKING_FAILED",
      { reason }
    ),

  unstakingLocked: (unlockTime: Date) =>
    new ValidatorStakingError(
      `Tokens are still in the unstaking period. Available at: ${unlockTime.toISOString()}`,
      "UNSTAKING_LOCKED",
      { unlockTime }
    )
};

export function getErrorMessage(
  err: unknown,
  fallbackMessage: React.ReactNode
): React.ReactNode {
  if (err instanceof ValidatorStakingError) {
    return (
      <div className="grid gap-2">
        <div className="text-destructive">{err.message}</div>
        {err.code && (
          <div className="text-[13px] text-muted-foreground">
            Error code: <code className="qn-mono">{err.code}</code>
          </div>
        )}
      </div>
    );
  } else if (
    isWalletStandardError(
      err,
      WALLET_STANDARD_ERROR__FEATURES__WALLET_ACCOUNT_FEATURE_UNIMPLEMENTED
    )
  ) {
    return (
      <>
        This account does not support the <code className="qn-mono">{err.context.featureName}</code>{" "}
        feature
      </>
    );
  } else if (
    isWalletStandardError(
      err,
      WALLET_STANDARD_ERROR__FEATURES__WALLET_FEATURE_UNIMPLEMENTED
    )
  ) {
    return (
      <div className="grid gap-4">
        <div>
          The wallet '{err.context.walletName}' (
          {err.context.supportedChains.sort().map((chain, ii, { length }) => (
            <React.Fragment key={chain}>
              <code className="qn-mono">{chain}</code>
              {ii === length - 1 ? null : ", "}
            </React.Fragment>
          ))}
          ) does not support the <code className="qn-mono">{err.context.featureName}</code> feature.
        </div>
        <div>
          Features supported:
          <ul>
            {err.context.supportedFeatures.sort().map((featureName) => (
              <li key={featureName}>
                <code className="qn-mono">{featureName}</code>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  } else if (
    isWalletStandardError(
      err,
      WALLET_STANDARD_ERROR__FEATURES__WALLET_ACCOUNT_CHAIN_UNSUPPORTED
    )
  ) {
    return (
      <div className="grid gap-4">
        <div>
          This account does not support the chain{" "}
          <code className="qn-mono">{err.context.chain}</code>.
        </div>
        <div>
          Chains supported:
          <ul>
            {err.context.supportedChains.sort().map((chain) => (
              <li key={chain}>
                <code className="qn-mono">{chain}</code>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  } else if (err && typeof err === "object" && "message" in err) {
    return String(err.message);
  }
  return fallbackMessage;
}
