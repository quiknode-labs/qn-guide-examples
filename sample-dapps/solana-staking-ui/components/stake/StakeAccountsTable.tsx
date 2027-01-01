import { shortenAddress } from "@/utils/solana/address";
import { getValidatorAddress } from "@/utils/config";
import { useState } from "react";
import { GetStakeAccountResponse } from "@/utils/solana/stake/get-stake-accounts";
import { IconChevron, QnEmptyState } from "../../qn-kit/react";

interface StakeAccountsTableProps {
  stakeAccounts: GetStakeAccountResponse[];
}

const ROWS_PER_PAGE = 3;

export function StakeAccountsTable({ stakeAccounts }: StakeAccountsTableProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.ceil(stakeAccounts.length / ROWS_PER_PAGE);

  if (!stakeAccounts.length) {
    return (
      <QnEmptyState
        title="No stake accounts found"
        description="Stake an amount above to create your first stake account."
      />
    );
  }

  const startIndex = (currentPage - 1) * ROWS_PER_PAGE;
  const endIndex = startIndex + ROWS_PER_PAGE;
  const currentAccounts = stakeAccounts
    .sort((a, b) => b.solBalance - a.solBalance)
    .slice(startIndex, endIndex);

  return (
    <div className="grid gap-2">
      <div className="qn-table-wrap">
        <table className="qn-table qn-table--dense">
          <thead>
            <tr>
              <th>Address</th>
              <th className="is-numeric">Stake (SOL)</th>
              <th className="is-numeric">Activation epoch</th>
              <th>Validator</th>
            </tr>
          </thead>
          <tbody>
            {currentAccounts.map((account) => (
              <tr key={account.address}>
                <td className="qn-mono">{shortenAddress(account.address)}</td>
                <td className="is-numeric qn-mono">{account.solBalance.toFixed(2)}</td>
                <td className="is-numeric qn-mono">{account.activationEpoch}</td>
                <td className="qn-mono">
                  {account.voter === getValidatorAddress()
                    ? "Quicknode"
                    : shortenAddress(account.voter)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] text-muted-foreground">
          Page {currentPage} of {totalPages}
        </span>
        <div className="flex gap-1">
          <button
            type="button"
            className="qn-btn qn-btn--secondary qn-btn--size-icon"
            aria-label="Previous page"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => p - 1)}
          >
            <IconChevron size={16} style={{ transform: "rotate(180deg)" }} />
          </button>
          <button
            type="button"
            className="qn-btn qn-btn--secondary qn-btn--size-icon"
            aria-label="Next page"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((p) => p + 1)}
          >
            <IconChevron size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
