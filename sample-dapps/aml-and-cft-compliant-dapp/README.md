# AML and CFT Compliant dApp (Historical)

> [Chainlink Functions](https://docs.chain.link/chainlink-functions) shut down on testnets on June 15, 2026 and on mainnet on June 30, 2026. The contract can no longer request fresh risk scores. The project does not implement [CRE](https://docs.chain.link/cre).

The [historical staking guide](https://www.quicknode.com/guides/ethereum-development/dapps/how-to-build-a-secure-dapp-with-aml-and-cft-compliance) explains how the original Base demo checked wallet scores before accepting ETH.

![AML and CFT Compliant dApp Screenshot](./public/app-overview.png)

## Project Overview

The primary goal of AML and CFT Compliant dApp is to provide a secure staking experience by incorporating an on-chain compliance check. The application:

- **Accepts ETH deposits** only from wallets that pass a risk evaluation.
- **Facilitates withdrawals** after verifying wallet compliance via an oracle-provided risk score.
- **Integrates off-chain risk data** from a dedicated Risk Assessment API using Chainlink Functions.

### Technical Architecture

- **Risk Assessment API:** A Quicknode add-on that provides a numeric risk score (0-100, where higher scores indicate lower risk) based on off-chain analysis (e.g., transaction patterns, known associations).
- **Chainlink Functions:** A decentralized oracle solution that fetches data from the API, processes it, and updates the smart contract. It uses DON-hosted or user-hosted [secrets](https://docs.chain.link/chainlink-functions/resources/secrets) for API key management and a callback mechanism to deliver results.
- **Smart Contract:** A Solidity contract that enforces staking rules based on risk scores. It integrates with Chainlink Functions to request and receive risk data.
- **Next.js Frontend:** A TypeScript-based React application using Next.js, Wagmi, and Viem for blockchain interactions.

> This project implements security checks at both the smart contract and frontend levels for a fully compliant dApp. If you opt for a frontend-only security check (e.g., querying the API directly), Chainlink Functions can be bypassed, but this will disable on-chain compliance enforcement.

**Data Flow:**

1. User initiates a risk check if they don’t have a risk score yet.
2. The Next.js API (`/api/check-risk`) triggers a Chainlink Functions request with the wallet address.
3. Chainlink Functions calls the Risk Assessment API, processes the response, and returns the risk score.
4. The smart contract updates the user’s risk profile and enforces compliance.
5. The frontend reflects changes via post-action refetching and displays the user’s risk score and progress bar and allows them to stake or withdraw based on their risk score.

### Key Components

#### 1. Smart Contract: `RiskBasedStaking.sol`

This Solidity contract handles staking and withdrawal operations with an integrated risk assessment:

- **Deposit Function:** Accepts ETH deposits if the wallet’s risk score is below a set threshold.
- **Withdraw Function:** Allows users to withdraw their staked ETH, subject to compliance checks.
- **Risk Score Storage:** Records the latest risk score for each wallet (updated via a Chainlink Functions callback).
- **Configurable Threshold:** Only wallets with a risk score below a predetermined threshold (e.g., 50 out of 100) are allowed to stake.

**Technical Details:**

- **Language:** Solidity (v0.8.18)
- **State Variables:**
  - `mapping(address => uint256) public stakedBalances` – User ETH deposits.
  - `mapping(address => uint256) public riskScores` – Latest wallet risk scores.
  - `uint256 public riskThreshold` – Maximum acceptable risk score.
  - `mapping(address => bool) public pendingRequests` – Tracks ongoing risk check requests.
- **Core Functions:**
  - `stake()`: Deposits ETH if the risk score is acceptable.
  - `withdraw(uint256 amount)`: Withdraws staked ETH after validating balances.
  - `sendRequest(...)`: Owner-only function to trigger a Chainlink Functions request for risk evaluation.
  - `fulfillRequest(bytes32, bytes, bytes)`: Internal callback to update the risk score.
  - `setRiskThreshold(uint256)`: Owner-only function to modify the risk threshold.

#### 2. Chainlink Functions Integration

Chainlink Functions acts as the bridge between off-chain risk data and the on-chain staking contract:

- **Data Source:** Retrieves a wallet’s risk score from the Risk Assessment API.
- **Job Execution:** Executes a JavaScript job (via Chainlink Functions) to call the API and return a numeric risk score.
- **Callback Mechanism:** The smart contract’s `fulfillRequest` function updates the wallet’s risk profile based on the returned score.

#### 3. Risk Assessment API

The Risk Assessment API delivers real-time risk evaluations for wallet addresses:

- **Risk Scoring:** Returns a numeric score (0–100) based on off-chain analysis (e.g., transaction history, known associations).
- **Multi-Chain Compatibility:** Works with Ethereum and other EVM-based networks.

**Sample API Response:**

```json
{
  "jsonrpc": "2.0",
  "result": {
    "score": 1,
    "severity": "CRITICAL_RISK",
    "entityType": "Sanction list",
    "entityName": "Sinbad.io"
  },
  "id": 1
}
```

#### 4. Next.js Frontend

The Next.js frontend provides an intuitive interface for users to interact with the staking contract:

- **Risk Score Display:** Shows the evaluated risk score of the connected wallet.
- **Deposit Section:** Allows users to stake ETH if they meet the compliance criteria.
- **Withdrawal Section:** Enables withdrawals of staked ETH.
- **Blockchain Interaction:** Built with Next.js, TypeScript, Wagmi, Viem, and Mantine UI for a modern user experience.

## Architecture Overview

```mermaid
graph TD;
    User -->|Interacts| NextJS_Frontend;
    NextJS_Frontend -->|Uses Wagmi/Viem| RiskBasedStaking_Contract;
    RiskBasedStaking_Contract -->|Triggers sendRequest| Chainlink_Functions;

    User -->|Uses| Rabby/Metamask;
    Chainlink_Functions -->|Executes JavaScript Job| Risk_Assessment_API;
    Risk_Assessment_API -->|Returns Risk Score| Chainlink_Functions;

    Chainlink_Functions -->|Calls fulfillRequest| RiskBasedStaking_Contract;
    RiskBasedStaking_Contract -->|Enforces Compliance & Updates State| NextJS_Frontend;

    subgraph Frontend
        NextJS_Frontend
    end

    subgraph Smart_Contract
        RiskBasedStaking_Contract
    end

    subgraph Chainlink
        Chainlink_Functions
    end

    subgraph External_API
        Risk_Assessment_API
    end

    subgraph Wallet
        Rabby/Metamask
    end
```

## Project Structure

### Foundry Project

The smart contract is developed and deployed using [Foundry](https://getfoundry.sh/). The directory structure is as follows:

```
├── README.md
├── foundry.toml
├── lib
│   ├── forge-std
│   └── foundry-chainlink-toolkit
├── remappings.txt
├── script
│   └── RiskBasedStaking.s.sol
├── src
│   └── RiskBasedStaking.sol
└── test
```

- **`foundry.toml`:** Foundry configuration file.
- **`lib/`:** Contains dependencies for testing and Chainlink integration.
- **`remappings.txt`:** Remappings for Foundry dependencies.
- **`script/RiskBasedStaking.s.sol`:** Foundry deployment script.
- **`src/RiskBasedStaking.sol`:** The smart contract that handles staking and withdrawal operations with an integrated risk assessment.

### Next.js Directory

The frontend is built with Next.js, leveraging modern React patterns and blockchain libraries. The structure is:

```
├── README.md
├── next.config.ts
├── package.json
├── public
├── src
│   ├── app
│   │   ├── api                         # API routes, including the Chainlink Functions integration
│   │   ├── favicon.ico
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   ├── page.module.css
│   │   └── page.tsx
│   ├── components                     # Reusable UI components (e.g., header, forms, banners)
│   │   ├── Header.tsx
│       └── HomePage.tsx
│   │   ├── InfoBanner.tsx
│   │   ├── Providers.tsx
│   │   └── StakingForm.tsx
│   ├── config                          # Wagmi/Viem configuration for wallet and contract interactions
│   │   └── wagmiConfig.ts
│   ├── hooks                           # Custom hooks for contract interactions and risk assessment
│   │   ├── useRiskCheck.ts
│   │   └── useStakingContract.ts
│   ├── lib                             # Smart contract helper functions and ABIs
│   │   └── RiskBasedStaking.ts
└── tsconfig.json
```

- **API Route:** Located in `src/app/api`, this API route leverages the [Chainlink Functions Toolkit](https://www.npmjs.com/package/@chainlink/functions-toolkit) to call Chainlink Functions.
- **Components & Hooks:** Manage UI and blockchain interactions with Mantine and Wagmi/Viem.
- **Configuration:** Centralizes wallet connectivity and contract addresses.

## Screenshots

![AML and CFT Compliant dApp Screenshot](./public/app-overview.png)


## Contributing

Contributions are welcome! Whether you improve the smart contract, refine the frontend, or add new features, your help is appreciated.

- **Report Issues:** Use GitHub Issues to report bugs or suggest features.
- **Submit Pull Requests:** Fork the repository, create a branch, and submit a pull request. Please follow the existing code style and include tests where applicable.
