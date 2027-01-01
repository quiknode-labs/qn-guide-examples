import React from 'react'
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "../../ui/card";
import { NFTsTable, NFTProps } from "./NFTsTable";

const TransactionCard = ({ walletAddress }: NFTProps) => (
  <Card>
    <CardHeader>
      <CardTitle>NFTs</CardTitle>
      <CardDescription>ERC-721 and ERC-1155 tokens from <code className="qn-mono">qn_fetchNFTs</code> (Token and NFT API).</CardDescription>
    </CardHeader>
    <CardContent>
      <NFTsTable walletAddress={walletAddress} />
    </CardContent>
  </Card>
);

export default TransactionCard;
