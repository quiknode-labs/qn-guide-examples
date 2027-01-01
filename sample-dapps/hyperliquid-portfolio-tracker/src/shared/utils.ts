import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { supabase } from './supabase';

// Tailwind class merging utility
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Format wallet address for display (0x123...abc)
export const formatAddress = (address: string): string => {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

// Only the server-side indexer can change portfolio data.
export const switchIndexerWallet = async (walletAddress: string): Promise<void> => {
  const { error } = await supabase
    .from('wallet_switch_requests')
    .insert({ requested_wallet_address: walletAddress });
  if (error) throw error;
};
