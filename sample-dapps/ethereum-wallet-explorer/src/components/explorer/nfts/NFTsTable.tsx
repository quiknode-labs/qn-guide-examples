// NFTsTable.tsx
"use client"
import React, { useEffect, useState } from 'react';
import { TableCell, TableRow, TableBody, Table, TableHeader, TableHead } from "../../ui/table";
import { Button } from '../../ui/button';
import TableSkeleton from '../helpers/TableSkeleton';
import { QnEmptyState, QnErrorState } from '../../../qn-kit/react';
import { json } from 'stream/consumers';

interface NFT {
    collectionName: string;
    collectionTokenId: string;
    collectionAddress: string;
    name: string;
    description: string;
    imageUrl: string;
    chain: string;
    network: string;
}

interface NFTProps {
    walletAddress: string;
}

const NFTsTable = ({ walletAddress }: NFTProps) => {
    const [nfts, setNfts] = useState<NFT[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalTokens, setTotalTokens] = useState(0);

    useEffect(() => {
        const fetchNFTs = async () => {
            setLoading(true);
            try {
                const response = await fetch(`/api/wallet/nfts?walletAddress=${walletAddress}&page=${currentPage}`);
                if (!response.ok) throw new Error('Failed to fetch NFTs');
                const jsonResponse = await response.json();
                setNfts(jsonResponse.nfts.assets);
                setTotalPages(jsonResponse.nfts.totalPages);
                setTotalTokens(jsonResponse.nfts.totalItems)
            } catch (err) {
                setError(err instanceof Error ? err.message : String(err));
            } finally {
                setLoading(false);
            }
        };

        if (walletAddress) fetchNFTs();
    }, [walletAddress, currentPage]);

    const nextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage((prevPage) => prevPage + 1);
        }
    };

    const prevPage = () => {
        if (currentPage > 1) {
            setCurrentPage((prevPage) => prevPage - 1);
        }
    };

    if (error) return <QnErrorState title="Couldn't load NFTs" error={error} />;
    if (!loading && !nfts.length) return <QnEmptyState title="No NFTs" description="This wallet holds no ERC-721 or ERC-1155 tokens." />;

    return (
        <>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Image</TableHead>
                        <TableHead>Collection</TableHead>
                        <TableHead>Token ID</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {loading ? <TableSkeleton numRows={7} /> :
                        nfts.map((nft) => (
                            <TableRow key={nft.collectionAddress + nft.collectionTokenId}>
                                <TableCell style={{ width: 72, paddingBlock: 8 }}>
                                    {nft.imageUrl ? (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img src={nft.imageUrl} alt={nft.name} width={48} height={48} style={{ display: 'block', width: 48, height: 48, objectFit: 'cover', borderRadius: 2, background: 'var(--qn-muted)' }} />
                                    ) : (
                                        <span className="qn-avatar qn-avatar--lg qn-muted" title="No image found">–</span>
                                    )}
                                </TableCell>
                                <TableCell>{nft.collectionName}</TableCell>
                                <TableCell className="qn-mono" style={{ maxWidth: 360, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={nft.collectionTokenId}>{nft.collectionTokenId}</TableCell>
                            </TableRow>
                        ))}
                </TableBody>
            </Table>
            <div className="qn-row qn-row--between" style={{ marginTop: 16 }}>
                <span className="qn-toolbar__count">{totalTokens} NFTs · page {currentPage} of {totalPages}</span>
                <div className="qn-row" style={{ gap: 8 }}>
                    <Button variant="outline" size="sm" onClick={prevPage} disabled={currentPage <= 1}>Previous</Button>
                    <Button variant="outline" size="sm" onClick={nextPage} disabled={currentPage >= totalPages}>Next</Button>
                </div>
            </div>
        </>
    );
};

export { NFTsTable, type NFTProps };
