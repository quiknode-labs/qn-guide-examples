// src/components/ExpandableCell.tsx
import React, { useState } from "react";
import { IconCopy, QnAddress } from "../qn-kit/react";

interface ExpandableCellProps {
  content: string; // Comma-separated string of addresses
}

const ExpandableCell: React.FC<ExpandableCellProps> = ({ content }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const addresses = content.split(",").map((a) => a.trim()).filter(Boolean);
  const firstAddress = addresses[0] ?? "";
  const remainingAddresses = addresses.slice(1);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(
      () => console.log("Text copied to clipboard"),
      (err) => console.error("Failed to copy text: ", err)
    );
  };

  return (
    <td className="align-top">
      <div className="flex flex-col items-start gap-1">
        {firstAddress ? <QnAddress value={firstAddress} chars={4} /> : <span className="qn-muted">N/A</span>}
        {isExpanded &&
          remainingAddresses.map((address, i) => (
            <QnAddress key={`${address}-${i}`} value={address} chars={4} />
          ))}
        {remainingAddresses.length > 0 && (
          <span className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="qn-link qn-link--inline"
              style={{ fontSize: 13 }}
            >
              {isExpanded ? "Show less" : `${remainingAddresses.length} more`}
            </button>
            <button
              type="button"
              onClick={() => copyToClipboard(content)}
              className="qn-addr__copy"
              title="Copy all addresses"
              aria-label="Copy all addresses"
            >
              <IconCopy size={14} />
            </button>
          </span>
        )}
      </div>
    </td>
  );
};

export default ExpandableCell;
