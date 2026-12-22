import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import TokenTable, { TokenProps } from "./TokenTable";


const TokenCard = ({ walletAddress }: TokenProps) => (
  <Card>
    <CardHeader>
      <CardTitle>Tokens</CardTitle>
      <CardDescription>SPL token accounts from <code className="qn-mono">getParsedProgramAccounts</code>.</CardDescription>
    </CardHeader>
    <CardContent>
      <TokenTable walletAddress={walletAddress} />
    </CardContent>
  </Card>
);

export default TokenCard;
