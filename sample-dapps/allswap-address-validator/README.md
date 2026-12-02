# AllSwap Multi-Chain Address & Memo Validator (Quicknode Sample)

> Pre-flight address format, checksum, and destination memo/tag validation paired with Quicknode JSON-RPC verification before submitting cross-chain transactions.

## Features

- Offline format and checksum validation across EVM, Solana, and memo-tagged networks (XRP, XLM, TON, Cosmos, HBAR)
- Optional live Quicknode JSON-RPC `eth_getCode` check to distinguish EOA recipients from smart contract addresses
- Companion web validator for 46+ blockchains: [AllSwap Address Validator](https://allswap.io/tools/address-validator)
- Core multi-chain validator repository: [multichain-memo-address-validator](https://github.com/mh185/multichain-memo-address-validator)

## Prerequisites

- Node.js 20+
- npm
- A Quicknode EVM endpoint URL (optional for live RPC verification)

## Setup

1. Clone the repository and enter this directory:
   ```bash
   git clone https://github.com/quiknode-labs/qn-guide-examples.git
   cd qn-guide-examples/sample-dapps/allswap-address-validator
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure your Quicknode endpoint:
   ```bash
   cp .env.example .env
   ```

## Run

```bash
npm start
```

## Notes

- Edit `src/index.ts` to test additional chains or integrate with your Quicknode RPC workflow.
- Explore more cross-chain security tooling at [AllSwap](https://allswap.io/) and follow [@allswapio](https://x.com/allswapio).
