import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { TransactionsTable, TransactionProps } from "./TransactionsTable";

const TransactionCard = ({ walletAddress }: TransactionProps) => (
  <Card>
    <CardHeader>
      <CardTitle>Transaction history</CardTitle>
      <CardDescription>Latest 20 signatures from <code className="qn-mono">getConfirmedSignaturesForAddress2</code>.</CardDescription>
    </CardHeader>
    <CardContent>
      <TransactionsTable walletAddress={walletAddress} />
    </CardContent>
  </Card>
);

export default TransactionCard;
