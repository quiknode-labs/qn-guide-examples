import { getValidatorAddress } from "@/utils/config";
import { shortenAddress } from "@/utils/solana/address";
import { IconExternal, QnQMark } from "../../qn-kit/react";

interface ValidatorInfoProps {
  apy: string;
}

export function ValidatorInfo({ apy }: ValidatorInfoProps) {
  return (
    <div className="rounded-sm border border-border bg-muted p-4 grid gap-3">
      <div className="flex items-center justify-between">
        <span className="qn-label qn-label--muted">Validator</span>
        <span className="qn-badge qn-badge--success">{apy} APY</span>
      </div>
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-sm border border-border bg-card">
          <QnQMark width={20} height={20} aria-hidden="true" />
        </span>
        <div className="grid gap-0.5">
          <span>Quicknode</span>
          <a
            className="qn-inline-link inline-flex items-center gap-1 text-[13px] text-muted-foreground"
            target="_blank"
            rel="noreferrer"
            href={`https://stakewiz.com/validator/${getValidatorAddress()}`}
          >
            Vote account: <span className="qn-mono">{shortenAddress(getValidatorAddress())}</span>
            <IconExternal size={12} />
          </a>
        </div>
      </div>
    </div>
  );
}
