import * as Dialog from "@radix-ui/react-dialog";
import { shortenAddress } from "@/utils/solana/address";
import {
  getExplorerAccountUrl,
  getExplorerTxUrl,
  getValidatorAddress
} from "@/utils/config";
import { IconExternal, IconX } from "../../qn-kit/react";

interface StakeSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  stakeAccount?: string;
  signature?: string;
}

function DetailLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="qn-inline-link inline-flex items-center gap-1"
    >
      {children}
      <IconExternal size={12} />
    </a>
  );
}

export function StakeSuccessModal({
  isOpen,
  onClose,
  stakeAccount,
  signature
}: StakeSuccessModalProps) {
  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="qn-overlay">
          <Dialog.Content
            className="qn-dialog qn-dialog--md max-w-[480px]"
            onClick={(e) => {
              e.stopPropagation();
            }}
          >
            <div className="qn-dialog__body grid gap-5">
              {/* Success Header */}
              <div className="flex items-start justify-between gap-4">
                <div className="qn-dialog__header">
                  <span className="qn-badge qn-badge--success w-fit">Confirmed</span>
                  <Dialog.Title className="qn-dialog__title">
                    Stake account created
                  </Dialog.Title>
                  <Dialog.Description className="qn-dialog__description">
                    Your stake is activating and will be earning rewards next epoch!
                  </Dialog.Description>
                </div>
                <Dialog.Close
                  className="qn-btn qn-btn--ghost qn-btn--size-icon"
                  aria-label="Close"
                >
                  <IconX size={16} />
                </Dialog.Close>
              </div>

              {/* Account Details */}
              <dl className="m-0 grid gap-3 rounded-sm border border-border bg-muted p-4 text-[13px]">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">Stake account</dt>
                  <dd className="m-0 qn-mono">
                    <DetailLink
                      href={
                        stakeAccount
                          ? getExplorerAccountUrl({
                              account: stakeAccount,
                              explorer: "solana-explorer"
                            })
                          : "#"
                      }
                    >
                      {stakeAccount && shortenAddress(stakeAccount)}
                    </DetailLink>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">Transaction</dt>
                  <dd className="m-0 qn-mono">
                    <DetailLink
                      href={
                        signature
                          ? getExplorerTxUrl({
                              signature: signature,
                              explorer: "solana-explorer"
                            })
                          : "#"
                      }
                    >
                      {signature && shortenAddress(signature)}
                    </DetailLink>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">Validator</dt>
                  <dd className="m-0">
                    <DetailLink
                      href={`https://stakewiz.com/validator/${getValidatorAddress()}`}
                    >
                      Quicknode
                    </DetailLink>
                  </dd>
                </div>
              </dl>

              {/* View Options */}
              {signature && (
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    className="qn-btn qn-btn--secondary qn-btn--size-sm"
                    onClick={() => {
                      window.open(
                        getExplorerTxUrl({
                          signature: signature,
                          explorer: "solana-explorer"
                        }),
                        "_blank"
                      );
                    }}
                  >
                    Explorer
                  </button>
                  <button
                    type="button"
                    className="qn-btn qn-btn--secondary qn-btn--size-sm"
                    onClick={() => {
                      window.open(
                        getExplorerTxUrl({
                          signature: signature,
                          explorer: "solscan"
                        }),
                        "_blank"
                      );
                    }}
                  >
                    Solscan
                  </button>
                  <button
                    type="button"
                    className="qn-btn qn-btn--secondary qn-btn--size-sm"
                    onClick={() => {
                      window.open(
                        getExplorerTxUrl({
                          signature: signature,
                          explorer: "solana-fm"
                        }),
                        "_blank"
                      );
                    }}
                  >
                    Solana FM
                  </button>
                </div>
              )}
            </div>
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
