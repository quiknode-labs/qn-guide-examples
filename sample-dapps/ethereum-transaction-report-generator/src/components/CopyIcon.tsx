// src/components/CopyIcon.tsx
// Kept because the Blockbook transaction report guide creates this file (Step 7). The table now
// copies through the kit's QnAddress, which draws the same kit icon; this stays available for reuse.
import React from "react";
import { IconCopy } from "../qn-kit/react";

const CopyIcon: React.FC = () => <IconCopy size={16} />;

export default CopyIcon;
