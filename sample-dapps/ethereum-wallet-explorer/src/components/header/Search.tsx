"use client"
import React, { FormEventHandler, useState } from 'react';
import { useRouter } from 'next/navigation'; 
import { Input } from "../ui/input";
import { Button } from "../ui/button";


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
                <span className="qn-sr">Wallet address or ENS name</span>
                <Input
                    name="search"
                    placeholder="Wallet address or ENS name"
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
        const response = await fetch(`/api/resolve?walletAddress=${encodeURIComponent(walletAddress)}`);
        if (!response.ok) {
            throw new Error('Failed to resolve address');
        }
        const data = await response.json();
        if (data.error) {
            throw new Error(data.error);
        }
        return data.address;
    } catch (error) {
        throw new Error('Invalid wallet address.');
    }
}