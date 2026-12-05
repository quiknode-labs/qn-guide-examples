"use client"
import React, { FormEventHandler, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PublicKey } from '@solana/web3.js';

const Search = () => {
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);

    const handleSearch: FormEventHandler<HTMLFormElement> = async (event) => {
        event.preventDefault();
        setError(null);

        const searchValue = (event.currentTarget.elements.namedItem('search') as HTMLInputElement).value;

        try {
            const walletAddress = await validateAddress(searchValue);
            router.push(`/wallet/${walletAddress}`);
        } catch (error) {
            setError(error instanceof Error ? error.message : 'An unexpected error occurred');
        }
    };

    return (
        <form className="qn-row" style={{ alignItems: 'flex-start' }} onSubmit={handleSearch}>
            <label className="qn-field" style={{ flex: '1 1 360px', maxWidth: 560 }}>
                <span className="qn-sr">Solana wallet address</span>
                <Input
                    name="search"
                    placeholder="Solana wallet address"
                    type="search"
                    aria-invalid={error ? true : undefined}
                />
                {error && <span className="qn-field__error">{error}</span>}
            </label>
            <Button type="submit" size="sm">Look up</Button>
        </form>
    );
};

export default Search;

async function validateAddress(walletAddress: string): Promise<string> {
    if (!walletAddress) {
        throw new Error('Wallet address is required.');
    }
    try {
        const pubKey = new PublicKey(walletAddress);
        return pubKey.toBase58();
    } catch {
        throw new Error('Invalid wallet address.');
    }
}
