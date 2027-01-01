
import { prisma } from '@/lib/prisma';
import { Card, CardTitle } from '@/components/ui/card';
import {
    formatTimestamp,
    getExplorerBlockUrl,
    getExplorerTxUrl,
    truncateAddress,
    cn
} from '@/lib/utils';
import { ArrowDownLeft, ArrowUpRight, ExternalLink, Box } from 'lucide-react';
import { QnEmptyState } from '@/qn-kit/react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

// Force dynamic since we're fetching data
export const dynamic = 'force-dynamic';

function formatDate(date: Date) {
    return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    }).format(date);
}

function HistoryItem({ activity }: { activity: any }) {
    const details = typeof activity.details === 'string'
        ? JSON.parse(activity.details)
        : activity.details;

    const isIn = activity.direction === 'in';
    const amountFormatted =
        typeof details.amountFormatted === 'string' ? details.amountFormatted : '';

    let amountDisplay = '';
    if (activity.activityType === 'ERC20TRANSFER' && details.token) {
        amountDisplay = `${amountFormatted} ${details.token.symbol}`;
    } else if (activity.activityType === 'NATIVETRANSFER') {
        amountDisplay = `${amountFormatted} ETH`;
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
        <div className="flex flex-col sm:flex-row gap-4 p-4 rounded-sm border border-border bg-card hover:bg-accent transition-colors">
            <div className={cn(
                "flex-shrink-0 w-8 h-8 rounded-sm flex items-center justify-center",
                isIn ? "bg-up-subtle text-up" : "bg-down-subtle text-down"
            )}>
                {isIn ? <ArrowDownLeft className="w-4 h-4" aria-label="Received" /> : <ArrowUpRight className="w-4 h-4" aria-label="Sent" />}
            </div>

            <div className="flex-1 min-w-0">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2 gap-2">
                    <div className="flex items-center gap-2">
                        <span className="text-foreground">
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

                <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                        <span className="text-xs">User:</span>
                        <span className="text-foreground">
                            {activity.user?.name || 'Unknown'}
                        </span>
                    </div>

                    <span className="hidden sm:inline text-muted-foreground/50">•</span>

                    <div className="flex items-center gap-1">
                        <span className="text-xs">{isIn ? 'From:' : 'To:'}</span>
                        <span className="font-mono text-xs bg-muted px-1 py-0.5 rounded-sm">
                            {counterparty ? truncateAddress(counterparty) : 'Unknown'}
                        </span>
                    </div>

                    <span className="hidden sm:inline text-muted-foreground/50">•</span>

                    <Link
                        href={getExplorerTxUrl(activity.chain, activity.txHash)}
                        target="_blank"
                        className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
                    >
                        <span className="text-xs">Tx</span>
                        <ExternalLink className="w-3 h-3" />
                    </Link>

                    {hasBlockRef && (
                        <>
                            <span className="hidden sm:inline text-muted-foreground/50">•</span>
                            <Link
                                href={getExplorerBlockUrl(activity.chain, blockRef)}
                                target="_blank"
                                className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors hover:underline"
                            >
                                <Box className="w-3 h-3" />
                                <span className="text-xs">{blockLabel}</span>
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

export default async function ActivityPage(props: {
    searchParams: Promise<{ page?: string }>
}) {
    const searchParams = await props.searchParams;
    const page = Number(searchParams.page) || 1;
    const pageSize = 10;

    const [activities, totalCount] = await Promise.all([
        prisma.activityLog.findMany({
            take: pageSize,
            skip: (page - 1) * pageSize,
            orderBy: { timestamp: 'desc' },
            include: { user: true },
        }),
        prisma.activityLog.count(),
    ]);

    const totalPages = Math.ceil(totalCount / pageSize);

    return (
        <div className="qn-section max-w-4xl">
            <div>
                <Link href="/" className="qn-link qn-link--sm">
                    ← Back to dashboard
                </Link>
            </div>
            <header className="qn-section__head">
                <div>
                <h2 className="qn-section__title">Activity history</h2>
                <p className="qn-section__desc">
                    Full history of monitored user streams, read from the local database.
                </p>
                </div>
            </header>

            <Card className="qn-card--flush">
                <div className="qn-card__bar">
                    <CardTitle>All activities</CardTitle>
                    <span className="qn-card__bar-meta">Total: {totalCount} events</span>
                </div>
                <div>
                    {activities.length === 0 ? (
                        <div className="p-4">
                            <QnEmptyState
                                title="No activity recorded"
                                description="Add a monitored address on the dashboard. Transfers the stream delivers are saved here."
                                action={<Link href="/" className="qn-btn qn-btn--secondary qn-btn--size-xs">Go to dashboard</Link>}
                            />
                        </div>
                    ) : (
                        <div className="flex flex-col gap-2 p-4">
                            {activities.map((activity) => (
                                <HistoryItem key={activity.id} activity={activity} />
                            ))}
                        </div>
                    )}

                    {/* Pagination Controls */}
                    {totalPages > 1 && (
                        <div className="p-4 border-t border-border flex items-center justify-between">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={page <= 1}
                                asChild={page > 1}
                            >
                                {page > 1 ? (
                                    <Link href={`/activity?page=${page - 1}`}>Previous</Link>
                                ) : (
                                    <span>Previous</span>
                                )}

                            </Button>
                            <span className="text-sm text-muted-foreground font-mono">
                                Page {page} of {totalPages}
                            </span>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={page >= totalPages}
                                asChild={page < totalPages}
                            >
                                {page < totalPages ? (
                                    <Link href={`/activity?page=${page + 1}`}>Next</Link>
                                ) : (
                                    <span>Next</span>
                                )}
                            </Button>
                        </div>
                    )}
                </div>
            </Card>
        </div>
    );
}
