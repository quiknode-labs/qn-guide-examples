import * as Dialog from "@radix-ui/react-dialog";
import { useCallback, useRef, useState } from "react";
import { UiWalletAccount } from "@wallet-standard/react";
import { useWalletAccountTransactionSendingSigner } from "@solana/react";
import {
  generateKeyPairSigner,
  getBase58Decoder,
  getBase64Encoder,
  getTransactionDecoder,
  partiallySignTransaction,
  Base64EncodedWireTransaction, TransactionMessageBytes
} from "@solana/kit";
import { getCurrentChain } from "@/utils/config";
import { LAMPORTS_PER_SOL } from "@/utils/constants";
import { ErrorDialog } from "../ErrorDialog";
import { StakeSuccessModal } from "./StakeSuccessModal";

interface StakeButtonProps {
  account: UiWalletAccount;
  stakeAmount: string;
  inSufficientBalance: boolean;
  onSuccess: () => void;
}

export function StakeButton({
  account,
  stakeAmount,
  inSufficientBalance,
  onSuccess
}: StakeButtonProps) {
  const currentChain = getCurrentChain();
  const transactionSendingSigner = useWalletAccountTransactionSendingSigner(
    account,
    currentChain
  );
  const [isSendingTransaction, setIsSendingTransaction] = useState(false);
  const [lastSignature, setLastSignature] = useState<string | undefined>();
  const [lastStakeAccount, setLastStakeAccount] = useState<
    string | undefined
  >();
  const { current: NO_ERROR } = useRef(Symbol());
  const [error, setError] = useState(NO_ERROR);

  const handleSubmit = useCallback(
    async (event: React.MouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
      if (!stakeAmount || !transactionSendingSigner) return;

      setError(NO_ERROR);
      setIsSendingTransaction(true);
      setLastSignature(undefined);
      setLastStakeAccount(undefined);
      try {
        const newAccount = await generateKeyPairSigner();
        setLastStakeAccount(newAccount.address);
        // Convert SOL to lamports
        const stakeLamports = Math.floor(
          parseFloat(stakeAmount) * LAMPORTS_PER_SOL
        );

        // Step 1: Generate the transaction message
        const generateResponse = await fetch("/api/stake/generate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            newAccountAddress: newAccount.address,
            stakeLamports,
            stakerAddress: account.address
          })
        });
        if (!generateResponse.ok) {
          throw new Error("Failed to generate transaction");
        }
        const { wireTransaction } = (await generateResponse.json()) as {
          wireTransaction: Base64EncodedWireTransaction;
        };

        const base64Encoder = getBase64Encoder();
        const transactionBytes = base64Encoder.encode(wireTransaction);
        const transactionDecoder = getTransactionDecoder();
        const decodedTransaction = transactionDecoder.decode(transactionBytes);
        const partialSignedTransaction = await partiallySignTransaction(
          [newAccount.keyPair],
          decodedTransaction
        );
        // leverages the wallet's transaction sending signer and rpc
        const rawSignature =
          await transactionSendingSigner.signAndSendTransactions([
            partialSignedTransaction
          ]);
        const signature = getBase58Decoder().decode(rawSignature[0]);

        // Call the new confirmation API endpoint
        const confirmResponse = await fetch("/api/transaction/confirm", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            txid: signature,
            targetCommitment: "processed",
            timeout: 30000,
            interval: 1000
          })
        });

        if (!confirmResponse.ok) {
          throw new Error("Failed to confirm transaction");
        }

        const confirmResult = await confirmResponse.json();
        if (confirmResult.error) {
          throw new Error(confirmResult.error);
        }

        setLastSignature(signature);
      } catch (error) {
        console.error("Staking error:", error);
        setError(error as symbol);
        setLastStakeAccount(undefined);
      } finally {
        setIsSendingTransaction(false);
      }
    },
    [account, stakeAmount, transactionSendingSigner, NO_ERROR]
  );

  const handleCloseModal = useCallback(() => {
    setLastSignature(undefined);
    setLastStakeAccount(undefined);
    onSuccess();
  }, [onSuccess]);

  const stakeAmountNumber = parseFloat(stakeAmount) || 0;
  const isZeroStake = stakeAmountNumber <= 0;
  const disableStakeButton = isSendingTransaction || inSufficientBalance || isZeroStake;
  const buttonLabel = isSendingTransaction
    ? "Confirming transaction"
    : inSufficientBalance
      ? "Insufficient balance"
      : isZeroStake
        ? "Enter stake amount"
        : "Stake";

  return (
    <>
      <button
        type="button"
        className="qn-btn qn-btn--default qn-btn--size-sm qn-btn--block"
        onClick={handleSubmit}
        disabled={disableStakeButton}
      >
        {buttonLabel}
      </button>

      {/* Progress dialog while the wallet signs and the transaction confirms */}
      <Dialog.Root open={isSendingTransaction}>
        <Dialog.Portal>
          <Dialog.Overlay className="qn-overlay">
            <Dialog.Content
              className="qn-dialog qn-dialog--md max-w-[440px]"
              onEscapeKeyDown={(e) => e.preventDefault()}
              onPointerDownOutside={(e) => e.preventDefault()}
            >
              <div className="qn-dialog__body grid gap-5" aria-busy="true">
                <div className="qn-dialog__header">
                  <Dialog.Title className="qn-dialog__title">
                    Staking your SOL...
                  </Dialog.Title>
                  <Dialog.Description className="qn-dialog__description">
                    Please wait while we process your stake transaction...
                  </Dialog.Description>
                </div>
                <div className="grid gap-2">
                  <span className="qn-skeleton h-2" />
                  <span className="qn-skeleton h-2 w-2/3" />
                </div>
              </div>
            </Dialog.Content>
          </Dialog.Overlay>
        </Dialog.Portal>
      </Dialog.Root>

      <StakeSuccessModal
        isOpen={!!lastSignature}
        onClose={handleCloseModal}
        signature={lastSignature}
        stakeAccount={lastStakeAccount}
      />

      {error !== NO_ERROR && (
        <ErrorDialog
          error={error}
          onClose={() => setError(NO_ERROR)}
          title="Staking failed"
        />
      )}

    </>
  );
}
