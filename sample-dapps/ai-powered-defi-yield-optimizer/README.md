# AI-Powered DeFi Yield Optimizer for Aerodrome Finance

An AI-powered DeFi yield farming optimizer that helps users build personalized portfolio strategies across Aerodrome Finance pools on Base network.

## 🚀 Features

### Core Functionality
- **Real-time Pool Data**: Fetches live pool data from the Aerodrome integration in Quicknode's [Swap API](https://www.quicknode.com/swap-api?utm_source=internal&utm_campaign=sample-apps&utm_content=ai-powered-defi-yield-optimizer)
- **AI-Powered Optimization**: Uses Claude AI for intelligent portfolio recommendations
- **Risk Assessment**: Comprehensive 5-step quiz to determine user risk profile
- **Smart Allocation**: Automated portfolio diversification with percentage allocations
- **Detailed Reasoning**: AI-generated explanations for each pool recommendation

### Pool Analysis
- **Multi-criteria**: TVL, APR, and volume analysis
- **Pool Type Support**: Stable pairs, volatile pairs, and concentrated liquidity pools
- **Token Verification**: Integration with verified token lists for safety
- **Real-time Metrics**: Live APR, TVL, and trading volume data

### User Experience
- **3-Step Workflow**: Pool overview → Risk assessment → Strategy results
- **Interactive Quiz**: Investment amount, risk tolerance, time horizon, and preferences
- **Visual Portfolio**: Pie charts and detailed breakdowns of recommendations

## 🏗️ Architecture

### System Overview

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   User Input    │    │   AI Processing  │    │  Pool Data API  │
│                 │    │                  │    │                 │
│ • Risk Quiz     │───▶│  Claude AI API   │◀───│ Quicknode API   │
│ • Preferences   │    │  • Analysis      │    │ • Live Pools    │
│ • Investment $  │    │  • Optimization  │    │ • Token Data    │
└─────────────────┘    │  • Reasoning     │    │ • Verification  │
                       └──────────────────┘    └─────────────────┘
                                │
                                ▼
                       ┌──────────────────┐
                       │ Optimized Strategy│
                       │                  │
                       │ • Pool Selection │
                       │ • Allocations    │
                       │ • Risk Scores    │
                       │ • Reasoning      │
                       └──────────────────┘
```


### Component Architecture

```
├── app
│   ├── api
│   │   └── optimize              # Server-side API route for AI optimization
│   ├── globals.css               # Global styles and CSS variables
│   ├── layout.tsx                # Root layout with providers and metadata
│   └── page.tsx                  # Main orchestrator component for the 3-phase flow
├── components
│   ├── pools
│   │   ├── enhanced-pool-card.tsx    # Rich pool data display with metrics
│   │   └── pool-overview.tsx         # Pool grid with sorting and filtering
│   ├── quiz
│   │   └── risk-assessment-quiz.tsx  # Multi-step risk profiling interface
│   ├── strategy
│   │   └── strategy-results.tsx      # AI-generated strategy visualization
│   ├── theme-provider.tsx            # Theme context for dark/light mode
│   └── ui                           # Reusable UI components (shadcn/ui)
├── hooks
│   └── use-mobile.tsx               # Responsive design hook
├── lib
│   ├── ai-optimizer.ts              # Claude AI integration and prompt engineering
│   ├── api.ts                       # Aerodrome API client and data fetching
│   ├── mock-data.ts                 # Fallback data for demo mode
│   ├── optimizer.ts                 # Portfolio optimization orchestrator
│   └── utils.ts                     # Utility functions and formatting
├── types
│   ├── pool.ts                      # Pool data structures and API responses
│   ├── strategy.ts                  # Strategy and risk profile interfaces
│   └── token.ts                     # Token metadata and verification types
```

## 📋 Prerequisites

### Accounts and APIs
1. **Anthropic Claude API** (only for AI strategies)
   - Sign up at [console.anthropic.com](https://console.anthropic.com/)
   - Get API key

2. **Quicknode Account**:
   - Sign up at [quicknode.com](https://www.quicknode.com/)
   - Get access to the [Swap API's Aerodrome integration](https://www.quicknode.com/swap-api?utm_source=internal&utm_campaign=sample-apps&utm_content=ai-powered-defi-yield-optimizer)
   - Get endpoint URL

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone https://github.com/quiknode-labs/qn-guide-examples.git
cd qn-guide-examples/sample-dapps/ai-powered-defi-yield-optimizer
```

### 2. Install Dependencies
```bash
pnpm install
# or
npm install
```

### 3. Environment Configuration

Without an Anthropic key you can still browse, sort and filter pools. If the live service returns no verified pools, the app labels the examples as simulated and disables strategy generation.
```bash
cp .env.example .env

```

Edit `.env`:
```bash
# Required for AI optimization
ANTHROPIC_API_KEY=your_claude_api_key_here

# Optional for live data (falls back to demo data)
QUICKNODE_ENDPOINT_URL=https://your-endpoint.base-mainnet.quiknode.pro/
QUICKNODE_ENDPOINT_TOKEN=your-auth-token
```

Copy **Base URL** and **Auth token** from the same Base mainnet endpoint. The browser calls `/api/aerodrome`, which authenticates with the add-on on the server. If you already have a full endpoint URL, put it in `QUICKNODE_ENDPOINT_URL` and leave `QUICKNODE_ENDPOINT_TOKEN` unset. Set the same server variables when deploying.

> [!NOTE]
> We recommend sending the **Auth token** in the `x-token` header for HTTPS requests. This reduces the risk of exposing credentials through URL logging and monitoring systems.
>
> Quicknode supports both header and URL-path authentication. Open **How to authenticate** on your endpoint overview to see the HTTPS examples. Keep the endpoint credentials in the server environment.

### 4. Run Development Server
```bash
pnpm dev
# or
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to see the application.

### 5. Production Build
```bash
pnpm build
pnpm start
```

## 🔧 Configuration Options

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | Only for AI strategies | Claude AI API key for optimization |
| `QUICKNODE_ENDPOINT_URL` | Yes | Base URL of a Base mainnet endpoint with the Aerodrome Swap API add-on |
| `QUICKNODE_ENDPOINT_TOKEN` | Yes with Base URL | Auth token from the same endpoint |

### API Endpoints

#### `/api/optimize` (POST)
Generates AI-powered portfolio optimization.

**Request:**
```typescript
{
  pools: DetailedPool[],
  riskProfile: RiskProfile
}
```

**Response:**
```typescript
{
  success: boolean,
  optimization: {
    recommendations: PoolRecommendation[],
    portfolioSummary: PortfolioMetrics
  },
  usedAI: boolean
}
```

## 🎯 Usage Guide

### Step 1: Pool Overview
- Browse real-time Aerodrome pools
- Filter by pool type, tokens, or characteristics
- Sort by TVL, APR, or volume
- Click "Build My Strategy" to start

### Step 2: Risk Assessment
Complete the 5-step questionnaire:

1. **Investment Amount**: $1,000 - $100,000+
2. **Risk Tolerance**: Conservative, Moderate, or Aggressive
3. **Time Horizon**: Short (1-3mo), Medium (3-6mo), or Long (6mo+)
4. **Pool Preferences**: Stable, Major tokens, Volatile, Concentrated liquidity
5. **Minimum TVL**: $100K - $10M+ for liquidity requirements

### Step 3: Strategy Results
View your personalized recommendations:

- **Portfolio Overview**: Expected APR, risk score, diversification
- **Allocation Chart**: Visual breakdown of recommended investments
- **Pool Details**: Specific reasoning for each recommendation
- **Implementation Guide**: Step-by-step instructions

### Getting Help
- **Documentation**: This README and inline code comments
- **API Documentation**: 
  - [Quicknode Swap API (Aerodrome)](https://www.quicknode.com/swap-api?utm_source=internal&utm_campaign=sample-apps&utm_content=ai-powered-defi-yield-optimizer)
  - [Anthropic Claude API](https://docs.anthropic.com/claude/reference/getting-started-with-the-api)
