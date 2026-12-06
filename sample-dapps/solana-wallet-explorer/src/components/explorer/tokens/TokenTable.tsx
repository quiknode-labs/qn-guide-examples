"use client"
import React, { useEffect, useState } from 'react';
import { TableCell, TableRow, TableBody, Table, TableHeader, TableHead } from "@/components/ui/table";
import { Token, TokensResponse, JupToken } from './types';
import { Button } from "@/components/ui/button";
import TableSkeleton from '../helpers/TableSkeleton';
import { QnAddress, QnEmptyState, QnErrorState } from '@/qn-kit/react';

export interface TokenProps {
    walletAddress: string;
}

const TokenTable = ({ walletAddress }: TokenProps) => {
    const [tokens, setTokens] = useState<Token[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [jupList, setJupList] = useState<JupToken[]>([]);
    const [currentPage, setCurrentPage] = useState(0); // Pagination state
    const tokensPerPage = 5; // Number of tokens to display per page

    useEffect(() => {
        const fetchTokens = async () => {
            setLoading(true);

            if (process.env.NEXT_PUBLIC_FETCH_JUPLIST == "true") {
                await fetchJupList();
            }

            try {
                const response = await fetch(`/api/wallet/tokens?walletAddress=${walletAddress}`);
                if (!response.ok) throw new Error('Failed to fetch tokens');
                const data: TokensResponse = await response.json();
                setTokens(data.tokens);
            } catch (err) {
                setError(err instanceof Error ? err.message : String(err));
            } finally {
                setLoading(false);
            }
        };

        if (walletAddress) fetchTokens();
    }, [walletAddress]);

    const fetchJupList = async () => {
        try {
            const response = await fetch('https://token.jup.ag/all');
            if (!response.ok) throw new Error('Failed to fetch tokens');
            const data: JupToken[] = await response.json();
            setJupList(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : String(err));
        }
    };

    // Calculate the tokens to display on the current page
    const tokensToShow = tokens.slice(currentPage * tokensPerPage, (currentPage + 1) * tokensPerPage);

    // Pagination handlers
    const nextPage = () => setCurrentPage((prev) => prev + 1);
    const prevPage = () => setCurrentPage((prev) => prev - 1);

    if (error) return <QnErrorState title="Couldn't load token balances" error={error} />;
    if (!loading && !tokens.length) return <QnEmptyState title="No tokens found" description="This wallet holds no SPL token accounts. Try another address, such as one of the examples on the home page." />;

    const pageCount = Math.max(1, Math.ceil(tokens.length / tokensPerPage));

    return (
        <>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="is-numeric" style={{ width: 56 }}>ID</TableHead>
                        <TableHead>Mint</TableHead>
                        <TableHead className="is-numeric">Quantity</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {loading ? <TableSkeleton numRows={tokensPerPage} /> :
                        tokensToShow.map((token, index) => {
                            const mint = token.account.data.parsed.info.mint;
                            const mintInfo = jupList?.find((jupToken) => jupToken.address === mint);
                            return (
                            <TableRow key={token.pubkey}>
                                <TableCell className="is-numeric qn-mono qn-muted">{index + 1 + currentPage * tokensPerPage}</TableCell>
                                <TableCell>
                                    {mintInfo ? <span>{mintInfo.name} <span className="qn-muted">{mintInfo.symbol}</span></span> : <QnAddress value={mint} chars={8} href={`https://explorer.solana.com/address/${mint}`} />}
                                </TableCell>
                                <TableCell className="is-numeric qn-mono">{token.account.data.parsed.info.tokenAmount.uiAmount}</TableCell>
                            </TableRow>
                        )})}
                </TableBody>
            </Table>
            <div className="qn-row qn-row--between" style={{ marginTop: 16 }}>
                <span className="qn-toolbar__count">{tokens.length} tokens · page {currentPage + 1} of {pageCount}</span>
                <div className="qn-row" style={{ gap: 8 }}>
                    <Button variant="outline" size="sm" onClick={prevPage} disabled={currentPage === 0}>Previous</Button>
                    <Button variant="outline" size="sm" onClick={nextPage} disabled={(currentPage + 1) * tokensPerPage >= tokens.length}>Next</Button>
                </div>
            </div>
        </>
    );
};

export default TokenTable;
