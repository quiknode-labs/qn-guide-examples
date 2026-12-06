'use client'

import { Card, CardContent } from '@/components/ui/card'

// Shown while the app searches recent blocks for your tokens. Kit skeletons shaped like a token card.
export function NFTCardSkeleton() {
  return (
    <Card className="h-full overflow-hidden p-0" aria-busy="true">
      <CardContent className="p-0">
        <div className="qn-skeleton h-64 w-full rounded-none" />
        <div className="space-y-3 p-4">
          <div className="qn-skeleton h-4" style={{ width: '70%' }} />
          <div className="qn-skeleton h-4" style={{ width: '90%' }} />
          <div className="qn-skeleton h-3 w-24" />
          <div className="qn-skeleton h-9 w-full" />
          <p className="text-center font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            Searching for tokens...
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
