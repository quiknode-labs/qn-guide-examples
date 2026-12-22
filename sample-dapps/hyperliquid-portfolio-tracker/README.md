# Quicknode Hyperliquid Portfolio Tracker

## Overview

A real-time portfolio tracker for Hyperliquid perpetual traders. Monitor positions, profit & loss, margin usage, vault holdings, and spot balances for any wallet address using Quicknode's Hyperliquid endpoint.

This demo uses React + Vite with TypeScript, Tailwind CSS, and Supabase PostgreSQL for real-time data updates.

## Features

- **Live Position Tracking** - Real-time updates on perpetual positions with profit & loss
- **Portfolio Analytics** - Account value, margin usage, and trading metrics
- **Vault Management** - Track vault holdings and lock-up schedules
- **Spot Holdings** - Monitor token balances with USD values
- **Search Any Wallet** - Switch between different wallet accounts

## What You Will Need

- Node.js v20 or higher
- [Quicknode Hyperliquid Endpoint](https://www.quicknode.com/chains/hyperliquid) 
- [Supabase account](https://supabase.com/dashboard/sign-up) 

## Getting Started

### Install Dependencies

Clone the repository and navigate to the project directory:

```bash
git clone https://github.com/quiknode-labs/qn-guide-examples.git
cd qn-guide-examples/sample-dapps/hyperliquid-portfolio-tracker
```

Then, install the dependencies:

```bash
npm install
```

### Set Environment Variables

Create your `.env` file:

```bash
cp .env.example .env
```

### Configure Supabase Database

1. Create a new Supabase project at [supabase.com](https://supabase.com/dashboard)
2. Click the **Connect** button
3. In the App Frameworks section, select **React** and change `using` to **Vite**
4. Copy `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to your `.env` file
5. Set `SUPABASE_SECRET_KEY` to a backend secret from the same project. Only the indexer uses this key. Never put it in a `VITE_` variable.
6. Navigate to **SQL Editor** in the Supabase dashboard
7. In a fresh test project, paste the contents of `supabase/schema.sql` and click **Run**

### Setup Quicknode Endpoint

1. Create a Hyperliquid endpoint at [Quicknode Dashboard](https://dashboard.quicknode.com/endpoints)
2. Under **API access URL → RPC**, copy the **Hypercore** URL. Move the token segment into `QUICKNODE_API_TOKEN`.
3. Set `QUICKNODE_API_URL` to the same hostname with `/info` as its path. To use a token in the URL instead, replace the final `/hypercore` path with `/info` and leave `QUICKNODE_API_TOKEN` unset.

> [!NOTE]
> We recommend sending the **Auth token** in the `x-token` header for HTTPS requests. This reduces the risk of exposing credentials through URL logging and monitoring systems.
>
> Keep `/info` as the service path. If you use the token in the URL, put it before `/info`.

Your `.env` should look like:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-publishable-key
SUPABASE_SECRET_KEY=your-server-only-secret
QUICKNODE_API_URL=https://your-endpoint.hype-mainnet.quiknode.pro/info
QUICKNODE_API_TOKEN=your-auth-token
```

### Run the Application

Run both the frontend and indexer:

```bash
npm run dev:both
```

Or run separately:

```bash
# Terminal 1 - Frontend
npm run dev

# Terminal 2 - Indexer
npm run indexer
```

Open [http://localhost:5173](http://localhost:5173) with your browser and search for a Hyperliquid wallet address to start tracking.

## Using the Dapp

1. Open [http://localhost:5173](http://localhost:5173) in your browser
2. Click the **Demo Wallet** button to load an example wallet address
3. Or enter any Hyperliquid wallet address (0x format) in the search bar
4. View live position data, profit & loss, margin usage, and vault holdings
5. Search for different wallet addresses to track multiple accounts

The indexer starts fetching data after the first wallet request. Both the indexer and the visible dashboard wait one second after each refresh before polling again. The demo tracks one wallet at a time and replaces the previous wallet’s data on a switch. Use an isolated test project. The indexer upserts one current snapshot per wallet. Start with the new schema in a fresh project if your existing table allows multiple rows per wallet.

## Architecture

```bash
src/
├── indexer/
│   ├── indexer.ts          # Main indexer orchestration & wallet management
│   └── apicalls.ts         # Hyperliquid info endpoint queries
├── components/
│   ├── ui/                 # UI components (Button, Card, Input, etc.)
│   └── dashboard/          # Dashboard components (WalletHeader, PositionsTable, etc.)
├── shared/
│   ├── types.ts            # TypeScript interfaces
│   ├── utils.ts            # Formatting, calculations & utility functions
│   ├── constants.ts        # UI constants for the dashboard
│   └── supabase.ts         # Supabase client for frontend access
├── Dashboard.tsx           # Main dashboard logic
└── main.tsx
supabase/
└── schema.sql              # Complete Database schema
```

### How It Works

**Data Flow:**
1. User enters wallet address → Frontend stores request in database
2. Indexer detects request (polls after each refresh) → Switches to new wallet
3. Indexer fetches data from Quicknode endpoint → Stores in database
4. Visible frontend waits one second between refreshes → UI updates with live data

**Components:**
- **Indexer** - Node.js process that fetches data from 5 Hyperliquid endpoints (account state, positions, vaults, spot balances, delegations) and stores it in PostgreSQL
- **Database** - Supabase PostgreSQL with 6 tables for storing trading data with financial precision
- **Frontend** - React app that displays trading data from the database in real-time

## Troubleshooting

**Indexer stops responding or no data appears:**

Restart the indexer:
```bash
npm run indexer
```

Then search for a wallet address again in the frontend.

**Database connection errors:**

Verify your Supabase credentials in `.env` are correct and the database schema has been applied using the SQL Editor.

**Quicknode endpoint errors:**

Make sure your endpoint URL ends with `/info` instead of `/evm`. Check your Quicknode dashboard to confirm the endpoint is active.

## Learn More

For detailed technical explanations, see the full guide:

- [Build a Real-Time Hyperliquid Portfolio Tracker](https://www.quicknode.com/guides/other-chains/hyperliquid/build-portfolio-tracker-using-hypercore-data) 
- [Quicknode Hyperliquid Docs](https://www.quicknode.com/docs/hyperliquid) 
- [Hyperliquid Documentation](https://hyperliquid.gitbook.io/hyperliquid-docs)

## Extending the Tracker

You can improve this project with:

- Liquidation warnings when positions approach dangerous margin levels
- Historical performance tracking with charts 
- Multi-wallet comparison views

