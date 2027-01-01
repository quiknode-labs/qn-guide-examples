'use client'

import { Card, CardContent } from '@/components/ui/card'

interface NFTCardLoadingProps {
  tokenId: bigint
}

// One token whose metadata is still loading from IPFS. Kit skeletons shaped like a token card.
export function NFTCardLoading({ tokenId }: NFTCardLoadingProps) {
  return (
    <Card className="h-full overflow-hidden p-0" aria-busy="true">
      <CardContent className="p-0">
        <div className="qn-skeleton h-64 w-full rounded-none" />
        <div className="space-y-3 p-4">
          <p className="font-mono text-[13px] text-muted-foreground">
            Loading Token #{tokenId.toString()}...
          </p>
          <div className="qn-skeleton h-4" style={{ width: '70%' }} />
          <div className="qn-skeleton h-4" style={{ width: '90%' }} />
          <div className="qn-skeleton h-9 w-full" />
          <p className="text-center font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            Fetching metadata from IPFS...
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
