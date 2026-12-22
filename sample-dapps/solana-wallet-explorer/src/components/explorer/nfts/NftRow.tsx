"use client"
import React, { useEffect, useState } from 'react';
import { Button } from "@/components/ui/button";
import Image from 'next/image';
import { DasApiAsset, DasApiAssetList } from '@/app/api/wallet/das/types';
import { QnEmptyState, QnErrorState } from '@/qn-kit/react';

export interface NftProps {
    walletAddress: string;
}

const NftRow = ({ walletAddress }: NftProps) => {
    const [tokens, setTokens] = useState<DasApiAsset[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1); // Pagination state, starting from page 1
    const tokensPerPage = 100; // Number of tokens to display per page

    useEffect(() => {
        const fetchTokens = async () => {
            setLoading(true);
            try {
                const params = new URLSearchParams({
                    walletAddress,
                    limit: String(tokensPerPage),
                    page: String(currentPage),
                });
                const response = await fetch(`/api/wallet/das?${params}`);
                if (!response.ok) throw new Error('Failed to fetch tokens');
                const data: JsonResponse = await response.json();
                setTokens(data.assets.items);
            } catch (err) {
                setError(err instanceof Error ? err.message : String(err));
            } finally {
                setLoading(false);
            }
        };

        if (walletAddress) fetchTokens();
    }, [walletAddress, currentPage, tokensPerPage]); // Include currentPage and tokensPerPage in the dependency array

    // Pagination handlers
    const nextPage = () => setCurrentPage((prev) => prev + 1);
    const prevPage = () => setCurrentPage((prev) => prev - 1);

    if (error) return <QnErrorState title="Couldn't load NFTs" error={error} />;
    if (loading) return (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4" aria-busy="true">
            {Array.from({ length: 5 }, (_, i) => <div key={i} className="qn-skeleton aspect-square" />)}
        </div>
    );
    if (!tokens.length) return <QnEmptyState title="No tokens found" description="The DAS API returned no assets for this wallet. Try another address." />;

    return (
        <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {tokens.map((token, index) => {
                    //@ts-ignore
                    const imageUri = token.content.links?.image; // Using optional chaining

                    if (!imageUri) {
                        return null; // Skip rendering this token if there's no image URI
                    }

                    return (
                        <div key={token.id as unknown as string} className="flex flex-col">
                            <div className="w-full aspect-square relative rounded-sm overflow-hidden border border-border bg-muted"> {/* Adjust width and height as needed */}
                                <Image
                                    src={imageUri}
                                    alt={`Token ${index + 1 + (currentPage - 1) * tokensPerPage}`}
                                    fill // replaces layout="fill"
                                    style={{ objectFit: 'cover' }} // replaces objectFit="cover"
                                    sizes="(max-width: 768px) 100vw, 50vw" // Include if you need to specify sizes
                                />

                            </div>
                        </div>
                    );
                })}
            </div>
            <div className="qn-row qn-row--between" style={{ marginTop: 16 }}>
                <span className="qn-toolbar__count">Page {currentPage}</span>
                <div className="qn-row" style={{ gap: 8 }}>
                    <Button variant="outline" size="sm" onClick={prevPage} disabled={currentPage === 1}>Previous</Button>
                    <Button variant="outline" size="sm" onClick={nextPage} disabled={tokens.length < tokensPerPage}>Next</Button>
                </div>
            </div>
        </>
    );
};

export default NftRow;

interface JsonResponse {
    assets: DasApiAssetList;
}
