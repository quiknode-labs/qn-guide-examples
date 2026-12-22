"use client"
import React, { useEffect, useState } from 'react';
import { TableCell, TableRow, TableBody, Table, TableHeader, TableHead } from "@/components/ui/table";
import { TransactionsResponse } from './types';
import { ConfirmedSignatureInfo } from '@solana/web3.js';
import { Button } from '@/components/ui/button';
import TableSkeleton from '../helpers/TableSkeleton';
import { QnAddress, QnEmptyState, QnErrorState } from '@/qn-kit/react';

interface TransactionProps {
    walletAddress: string;
}

const TransactionsTable = ({ walletAddress }: TransactionProps) => {
    const [transactions, setTransactions] = useState<ConfirmedSignatureInfo[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(0); // Pagination state
    const transactionsPerPage = 5; // Number of tokens to display per page

    useEffect(() => {
        const fetchTransactions = async () => {
            setLoading(true);
            try {
                const response = await fetch(`/api/wallet/tx?walletAddress=${walletAddress}`);
                if (!response.ok) {
                    // Show the RPC error the API route returned, so readers can search it.
                    const body = await response.json().catch(() => null);
                    throw new Error(body?.error ? `Failed to fetch transactions: ${body.error}` : 'Failed to fetch transactions');
                }
                const data: TransactionsResponse = await response.json();
                setTransactions(data.txIds);
            } catch (err) {
                setError(err instanceof Error ? err.message : String(err));
            } finally {
                setLoading(false);
            }
        };

        if (walletAddress) fetchTransactions();
    }, [walletAddress]);
    // Calculate the tokens to display on the current page
    const transactionsToShow = transactions.slice(currentPage * transactionsPerPage, (currentPage + 1) * transactionsPerPage);

    // Pagination handlers
    const nextPage = () => setCurrentPage((prev) => prev + 1);
    const prevPage = () => setCurrentPage((prev) => prev - 1);

    if (error) return <QnErrorState title="Couldn't load transactions" error={error} />;
    if (!loading && !transactions.length) return <QnEmptyState title="No transaction history found" description="This wallet has no confirmed signatures. Try another address." />;

    const pageCount = Math.max(1, Math.ceil(transactions.length / transactionsPerPage));

    return (<>
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead className="is-numeric" style={{ width: 56 }}>ID</TableHead>
                    <TableHead>Signature</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="is-numeric">Slot</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {loading ? <TableSkeleton numRows={transactionsPerPage} numCols={5} /> :
                    transactionsToShow.map((transaction, index) => (
                        <TableRow key={transaction.signature}>
                            <TableCell className="is-numeric qn-mono qn-muted">{index + 1 + currentPage * transactionsPerPage}</TableCell>
                            <TableCell><QnAddress value={transaction.signature} chars={10} href={`https://explorer.solana.com/tx/${transaction.signature}`} /></TableCell>
                            <TableCell>
                                {transaction.err
                                    ? <span className="qn-badge qn-badge--destructive">{transaction.confirmationStatus ?? 'failed'}</span>
                                    : <span className="qn-badge qn-badge--success">{transaction.confirmationStatus}</span>}
                            </TableCell>
                            <TableCell className="qn-muted">{transaction.blockTime ? new Date(transaction.blockTime * 1000).toLocaleString() : ''}</TableCell>
                            <TableCell className="is-numeric qn-mono">{transaction.slot}</TableCell>
                        </TableRow>
                    ))}
            </TableBody>
        </Table>
        <div className="qn-row qn-row--between" style={{ marginTop: 16 }}>
            <span className="qn-toolbar__count">{transactions.length} transactions · page {currentPage + 1} of {pageCount}</span>
            <div className="qn-row" style={{ gap: 8 }}>
                <Button variant="outline" size="sm" onClick={prevPage} disabled={currentPage === 0}>Previous</Button>
                <Button variant="outline" size="sm" onClick={nextPage} disabled={(currentPage + 1) * transactionsPerPage >= transactions.length}>Next</Button>
            </div>
        </div>
    </>
    );
};

export { TransactionsTable, type TransactionProps };
