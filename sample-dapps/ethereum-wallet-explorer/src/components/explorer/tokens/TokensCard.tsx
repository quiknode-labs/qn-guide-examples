import React from 'react'
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "../../ui/card";
import { TokensTable, TokenProps } from "./TokensTable";

const TokenCard = ({ walletAddress }: TokenProps) => (
  <Card>
    <CardHeader>
      <CardTitle>Tokens</CardTitle>
      <CardDescription>ERC-20 balances from <code className="qn-mono">qn_getWalletTokenBalance</code> (Token and NFT API).</CardDescription>
    </CardHeader>
    <CardContent>
      <TokensTable walletAddress={walletAddress} />
    </CardContent>
  </Card>
);

export default TokenCard;
