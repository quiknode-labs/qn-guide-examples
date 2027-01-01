import React from 'react'
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "../../ui/card";
import { TransactionsTable, TransactionProps } from "./TransactionsTable";

const TransactionCard = ({ walletAddress }: TransactionProps) => (
  <Card>
    <CardHeader>
      <CardTitle>Transactions</CardTitle>
      <CardDescription>Latest 100 transactions from <code className="qn-mono">bb_getAddress</code> (Blockbook add-on).</CardDescription>
    </CardHeader>
    <CardContent>
      <TransactionsTable walletAddress={walletAddress} />
    </CardContent>
  </Card>
);

export default TransactionCard;
