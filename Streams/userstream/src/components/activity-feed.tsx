'use client';

import { useAppStore } from '@/lib/store';
import { Card, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ArrowDownLeft, ArrowUpRight, Box, ExternalLink } from 'lucide-react';
import { QnEmptyState } from '@/qn-kit/react';
import {
  formatTimestamp,
  getExplorerBlockUrl,
  getExplorerTxUrl,
  truncateAddress,
  cn
} from '@/lib/utils';
import Link from 'next/link';

function formatDate(date: Date) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(date);
}

function ActivityItem({ activity }: { activity: any }) {
  const details = typeof activity.details === 'string'
    ? JSON.parse(activity.details)
    : activity.details;

  const isIn = activity.direction === 'in';
  const amountFormatted =
    typeof details.amountFormatted === 'string' ? details.amountFormatted : '';

  // Format amount based on event type
  let amountDisplay = '';
  if (activity.activityType === 'ERC20TRANSFER' && details.token) {
    amountDisplay = `${amountFormatted} ${details.token.symbol}`;
  } else if (activity.activityType === 'NATIVETRANSFER') {
    amountDisplay = `${amountFormatted} ETH`; // Assuming ETH/Native
  } else if (activity.activityType === 'SOLTRANSFER') {
    amountDisplay = `${amountFormatted} SOL`;
  } else if (activity.activityType === 'SPLTRANSFER') {
    const tokenSymbol = details.token?.symbol
      || (typeof details.mint === 'string' ? truncateAddress(details.mint) : 'SPL');
    amountDisplay = `${amountFormatted} ${tokenSymbol}`;
  }

  const fromAddress = typeof details.from === 'string' ? details.from : null;
  const toAddress = typeof details.to === 'string' ? details.to : null;
  const counterparty = isIn ? fromAddress : toAddress;
  const blockRef = details.blockNumber ?? details.slot;
  const hasBlockRef = blockRef !== undefined && blockRef !== null;
  const blockLabel = details.slot ? `Slot ${details.slot}` : `Block ${details.blockNumber}`;
  

  return (
    <div className="flex gap-3 p-3 rounded-sm border border-border bg-card hover:bg-accent transition-colors group">
      {/* Icon Column */}
      <div className={cn(
        "flex-shrink-0 w-8 h-8 rounded-sm flex items-center justify-center",
        isIn ? "bg-up-subtle text-up" : "bg-down-subtle text-down"
      )}>
        {isIn ? <ArrowDownLeft className="w-4 h-4" aria-label="Received" /> : <ArrowUpRight className="w-4 h-4" aria-label="Sent" />}
      </div>

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 mb-1">
          <div className="flex items-center gap-2">
            <span className="text-sm text-foreground font-mono">
              {isIn ? 'Received' : 'Sent'} {amountDisplay}
            </span>
            <Badge variant="outline" className="font-mono text-[11px] uppercase">
              {activity.chain.split('-')[0]}
            </Badge>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>{formatDate(new Date(activity.timestamp))}</span>
            <span>•</span>
            <span>{formatTimestamp(new Date(activity.timestamp))}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <span className="text-xs">User:</span>
            <span className="text-foreground">
              {activity.user?.name || 'Unknown'}
            </span>
          </div>

          <span className="text-muted-foreground/50">•</span>

          <div className="flex items-center gap-1">
            <span className="text-xs">{isIn ? 'From:' : 'To:'}</span>
            <span className="font-mono text-xs bg-muted px-1 py-0.5 rounded-sm">
              {counterparty ? truncateAddress(counterparty) : 'Unknown'}
            </span>
          </div>

          <Link
            href={getExplorerTxUrl(activity.chain, activity.txHash)}
            target="_blank"
            className="ml-auto flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            Tx <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </Link>

          {hasBlockRef && (
            <div className="flex items-center gap-1 ml-2">
              <Box className="w-3 h-3 text-muted-foreground/60" />
              <Link
                href={getExplorerBlockUrl(activity.chain, blockRef)}
                target="_blank"
                className="text-xs text-muted-foreground hover:text-foreground transition-colors hover:underline"
              >
                ({blockLabel})
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function ActivityFeed() {
  const { activities } = useAppStore();
  const hasActivity = activities.length > 0;

  return (
    <Card className="qn-card--flush h-full min-h-[500px]">
      <div className="qn-card__bar flex-wrap">
        <CardTitle className="py-3">Live activity feed</CardTitle>
        <div className="ml-auto flex flex-wrap items-center gap-2 py-2">
          <Popover>
            <PopoverTrigger asChild>
              <button type="button" className="qn-btn qn-btn--ghost qn-btn--size-xs">
                {hasActivity ? "Setup help" : "Getting started"}
              </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-[360px] max-w-[calc(100vw-32px)] p-4">
              <div className="space-y-3">
                <div>
                  <h4 className="text-sm">First-run checklist</h4>
                  <p className="text-xs text-muted-foreground mt-1">
                    If the feed is empty, it usually just means no wallet is being monitored yet.
                  </p>
                </div>

                <ol className="list-decimal pl-5 space-y-2 text-sm">
                  <li>
                    <span>Add a wallet</span>
                    <span className="text-muted-foreground"> (left panel → Monitor user)</span>
                  </li>
                  <li>
                    <span>Trigger a transaction</span>
                    <span className="text-muted-foreground"> (send/receive on the wallet)</span>
                  </li>
                  <li>
                    <span>Watch activity appear</span>
                    <span className="text-muted-foreground"> (events stream in via webhook)</span>
                  </li>
                </ol>

                <div className="rounded-sm border border-border bg-muted p-3 text-xs text-muted-foreground">
                  <div className="text-foreground mb-1">Free plan note</div>
                  The free plan typically allows <span className="text-foreground">1 endpoint</span> +{' '}
                  <span className="text-foreground">1 active stream</span>. The minimal EVM path reuses a
                  single stream and relies on dynamic address registration from the UI.
                </div>
              </div>
            </PopoverContent>
          </Popover>
          <Link href="/activity" className="qn-btn qn-btn--secondary qn-btn--size-xs">
            View all
          </Link>
          <Badge variant="secondary" className="font-mono">
            {activities.length} events
          </Badge>
        </div>
      </div>
      <div className="flex-1 min-h-0">
        <ScrollArea className="h-full">
          <div className="flex flex-col gap-2 p-4">
            {activities.length === 0 ? (
              <QnEmptyState
                title="No activity yet"
                description="Add a monitored wallet, then send or receive on it. Matching transfers appear here as soon as the stream delivers them."
              />
            ) : (
              activities.map((activity) => (
                <ActivityItem key={`${activity.id}-${activity.txHash}`} activity={activity} />
              ))
            )}
          </div>
        </ScrollArea>
      </div>
    </Card>
  );
}
