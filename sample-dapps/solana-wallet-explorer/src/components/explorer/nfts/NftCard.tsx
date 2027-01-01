import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import NftRow, { NftProps } from "./NftRow";


const NftCard = ({ walletAddress }: NftProps) => (
  <Card>
    <CardHeader>
      <CardTitle>NFTs</CardTitle>
      <CardDescription>Digital assets with an image, from <code className="qn-mono">getAssetsByOwner</code> (Metaplex DAS API).</CardDescription>
    </CardHeader>
    <CardContent>
      <NftRow walletAddress={walletAddress} />
    </CardContent>
  </Card>
);

export default NftCard;
