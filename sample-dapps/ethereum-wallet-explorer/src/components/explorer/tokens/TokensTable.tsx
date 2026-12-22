"use client"
import React, { useEffect, useState } from 'react';
import { TableCell, TableRow, TableBody, Table, TableHeader, TableHead } from "../../ui/table";
import { Button } from '../../ui/button';
import TableSkeleton from '../helpers/TableSkeleton';
import { QnEmptyState, QnErrorState } from '../../../qn-kit/react';

interface ERC20Token {
    name: string;
    symbol: string;
    decimals: string;
    address: string;
    quantityIn: string;
    quantityOut: string;
    totalBalance: string;
}

interface TokenProps {
    walletAddress: string;
}

const TokensTable = ({ walletAddress }: TokenProps) => {
    const [tokens, setTokens] = useState<ERC20Token[]>([]);
    const [totalPages, setTotalPages] = useState(1);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalTokens, setTotalTokens] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchTokens = async (page: number) => {
        setLoading(true);
        try {
            const response = await fetch(`/api/wallet/tokens?walletAddress=${walletAddress}&page=${page}`);
            if (!response.ok) throw new Error('Failed to fetch token balances');
            const jsonResponse = await response.json();
            setTotalTokens(jsonResponse.tokens.totalItems)
            setTokens(jsonResponse.tokens.result);
            setTotalPages(jsonResponse.tokens.totalPages);
            setCurrentPage(jsonResponse.tokens.pageNumber);
        } catch (err) {
            setError(err instanceof Error ? err.message : String(err));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (walletAddress) fetchTokens(currentPage);
    }, [walletAddress, currentPage]);

    const nextPage = () => {
        if (currentPage < totalPages) {
            fetchTokens(currentPage + 1);
        }
    };

    const prevPage = () => {
        if (currentPage > 1) {
            fetchTokens(currentPage - 1);
        }
    };

    if (error) return <QnErrorState title="Couldn't load token balances" error={error} />;
    if (!loading && !tokens.length) return <QnEmptyState title="No ERC-20 tokens" description="This wallet holds no ERC-20 token balances." />;

    return (
        <>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Symbol</TableHead>
                        <TableHead className="is-numeric">Total balance</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {loading ? <TableSkeleton numRows={5} /> : // Assuming 5 rows for skeleton loader
                        tokens.map((token) => (
                            <TableRow key={token.address}>
                                <TableCell>{token.name}</TableCell>
                                <TableCell className="qn-muted">{token.symbol}</TableCell>
                                <TableCell className="is-numeric qn-mono">{(parseInt(token.totalBalance) / Math.pow(10, parseInt(token.decimals))).toString()}</TableCell>
                            </TableRow>
                        ))}
                </TableBody>
            </Table>
            <div className="qn-row qn-row--between" style={{ marginTop: 16 }}>
                <span className="qn-toolbar__count">{totalTokens} tokens · page {currentPage} of {totalPages}</span>
                <div className="qn-row" style={{ gap: 8 }}>
                    <Button variant="outline" size="sm" onClick={prevPage} disabled={currentPage <= 1}>Previous</Button>
                    <Button variant="outline" size="sm" onClick={nextPage} disabled={currentPage >= totalPages}>Next</Button>
                </div>
            </div>
        </>
    );
};

export { TokensTable, type TokenProps };
