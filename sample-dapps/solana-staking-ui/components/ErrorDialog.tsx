import * as Dialog from "@radix-ui/react-dialog";
import { useState } from "react";
import { getErrorMessage } from "@/utils/errors";
import { IconAlert } from "../qn-kit/react";

type Props = Readonly<{
  error: unknown;
  onClose?(): false | void;
  title?: string;
}>;

export function ErrorDialog({ error, onClose, title }: Props) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <Dialog.Root
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          if (!onClose || onClose() !== false) {
            setIsOpen(false);
          }
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="qn-overlay">
          <Dialog.Content role="alertdialog" className="qn-alert-dialog">
            <div className="flex items-center gap-2 text-destructive">
              <IconAlert size={20} />
              <Dialog.Title className="qn-alert-dialog__title text-[22px]">
                {title ?? "Staking failed"}
              </Dialog.Title>
            </div>

            {/* The error as returned, so readers can search it */}
            <Dialog.Description asChild>
              <div className="qn-alert-dialog__description break-words">
                {getErrorMessage(error, "An unexpected error occurred")}
              </div>
            </Dialog.Description>

            <div className="qn-alert-dialog__actions">
              <Dialog.Close className="qn-btn qn-btn--secondary qn-btn--size-sm">
                Close
              </Dialog.Close>
            </div>
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
