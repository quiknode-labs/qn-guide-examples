import { shortenAddress } from "@/utils/solana/address";

interface WalletHeaderProps {
  address?: string;
  balance: number;
}

export function WalletHeader({ address, balance }: WalletHeaderProps) {
  return (
    <div className="grid gap-1">
      <span className="qn-label qn-label--muted">Wallet</span>
      <span className="qn-mono text-[14px]">{address && shortenAddress(address)}</span>
      <span className="text-[13px] text-muted-foreground">
        Balance: <span className="qn-mono">{balance.toFixed(2)} SOL</span>
      </span>
    </div>
  );
}
