/**
 * Pre-flight multi-chain address & memo validation paired with Quicknode JSON-RPC verification.
 * Web Validator: https://allswap.io/tools/address-validator
 */

export interface PreFlightResult {
  chain: string;
  address: string;
  validFormat: boolean;
  isContract?: boolean;
  memoRequired?: boolean;
  note?: string;
}

const EVM_ADDR = /^0x[a-fA-F0-9]{40}$/;
const SOL_ADDR = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const MEMO_CHAINS = new Set(['xrp', 'xlm', 'ton', 'eos', 'cosmos', 'atom', 'hbar']);

export async function validateBeforeRpcTransfer(
  chain: string,
  address: string,
  memo?: string,
  quicknodeRpcUrl?: string
): Promise<PreFlightResult> {
  const c = chain.toLowerCase();
  if (MEMO_CHAINS.has(c) && (!memo || !memo.trim())) {
    return {
      chain,
      address,
      validFormat: false,
      memoRequired: true,
      note: 'Destination memo/tag is required for this network.'
    };
  }

  let validFormat = false;
  if (c === 'ethereum' || c === 'base' || c === 'arbitrum' || c === 'evm') {
    validFormat = EVM_ADDR.test(address);
  } else if (c === 'solana') {
    validFormat = SOL_ADDR.test(address);
  } else {
    validFormat = address.trim().length >= 20;
  }

  if (!validFormat) {
    return { chain, address, validFormat: false, note: 'Address failed local format pre-flight check.' };
  }

  let isContract: boolean | undefined;
  if (quicknodeRpcUrl && (c === 'ethereum' || c === 'base' || c === 'arbitrum' || c === 'evm')) {
    const resp = await fetch(quicknodeRpcUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_getCode', params: [address, 'latest'] })
    });
    const data = (await resp.json()) as { result?: string };
    isContract = Boolean(data.result && data.result !== '0x');
  }

  return { chain, address, validFormat: true, isContract };
}

async function main() {
  const rpcUrl = process.env.QUICKNODE_RPC_URL;
  const sample = await validateBeforeRpcTransfer('ethereum', '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045', undefined, rpcUrl);
  console.log('Pre-flight result:', sample);
}

main().catch(console.error);
