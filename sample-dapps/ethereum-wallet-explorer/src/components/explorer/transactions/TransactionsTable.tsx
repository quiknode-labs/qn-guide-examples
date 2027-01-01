"use client"
import React, { useEffect, useState } from 'react';
import { TableCell, TableRow, TableBody, Table, TableHeader, TableHead } from "../../ui/table";
import { Button } from '../../ui/button';
import TableSkeleton from '../helpers/TableSkeleton';
import { QnAddress, QnEmptyState, QnErrorState } from '../../../qn-kit/react';

interface Transaction {
    transactionHash: string;
    blockNumber: string;
    from: string;
    to: string;
    value: string;
    internal: string;
}

interface TransactionProps {
    walletAddress: string;
}

const TransactionsTable = ({ walletAddress }: TransactionProps) => {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(0);
    const transactionsPerPage = 7;


    useEffect(() => {
        const fetchTransactions = async () => {
            setLoading(true);
            setError(null);
            setCurrentPage(0);
            try {
                const response = await fetch(`/api/wallet/transactions?walletAddress=${walletAddress}`);
                if (!response.ok) throw new Error('Ethereum Blockbook could not load this wallet’s history. Check the Blockbook add-on and try again.');
                const { transactions } = await response.json();
                setTransactions(transactions);
            } catch (err) {
                setError(err instanceof Error ? err.message : String(err));
            } finally {
                setLoading(false);
            }
        };

        if (walletAddress) fetchTransactions();
    }, [walletAddress]);

    const transactionsToShow = transactions.slice(currentPage * transactionsPerPage, (currentPage + 1) * transactionsPerPage);

    const nextPage = () => setCurrentPage((prev) => prev + 1);
    const prevPage = () => setCurrentPage((prev) => prev - 1);

    if (error) return <QnErrorState title="Couldn't load transactions" error={error} />;
    if (!loading && !transactions.length) return <QnEmptyState title="No transactions" description="Blockbook returned no transactions for this wallet." />;

    const pageCount = Math.max(1, Math.ceil(transactions.length / transactionsPerPage));

    return (
        <>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Transaction hash</TableHead>
                        <TableHead className="is-numeric">Block</TableHead>
                        <TableHead>From</TableHead>
                        <TableHead>To</TableHead>
                        <TableHead className="is-numeric">Value</TableHead>
                        <TableHead>Internal</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {loading ? <TableSkeleton numRows={transactionsPerPage} numCols={6} /> :
                        transactionsToShow.map((transaction, index) => (
                            <TableRow key={index}>
                                <TableCell><QnAddress value={transaction.transactionHash} href={`https://etherscan.io/tx/${transaction.transactionHash}`} /></TableCell>
                                <TableCell className="is-numeric qn-mono">{transaction.blockNumber}</TableCell>
                                <TableCell><QnAddress value={transaction.from} chars={4} /></TableCell>
                                <TableCell>{transaction.to ? <QnAddress value={transaction.to} chars={4} /> : <span className="qn-muted">Contract creation</span>}</TableCell>
                                <TableCell className="is-numeric qn-mono">{transaction.value} ETH</TableCell>
                                <TableCell>{transaction.internal === "✅" ? <span className="qn-badge qn-badge--success">Yes</span> : <span className="qn-muted">No</span>}</TableCell>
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
