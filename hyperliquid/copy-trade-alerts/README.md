# Onchain Alert Receiver for AI Agents, with a Hyperliquid Copy-Trading Example

Ask an AI agent with the Quicknode MCP server for an onchain alert, and the agent creates it in your Quicknode account. This project is the endpoint that receives the alerts. It verifies each request, turns it into a message, and forwards it to Telegram. The main example sends an alert each time a Hyperliquid trader on your watch list trades.

Telegram is only one destination. Replace one function and the same receiver can feed a trading bot, a queue, or any service.

```text
Onchain alert (send-test)
0x6a9e…13a6 open long xyz:SOXL 39.51 @ 43.118 ($1,704)
```

## How it works

1. **Alert.** The agent creates a Quicknode Stream or Webhook that sends matches to your URL.
2. **Receiver.** [`verify.ts`](./verify.ts) checks the signature. [`format.ts`](./format.ts) turns the body into text. [`receiver.ts`](./receiver.ts) passes the result to `handleAlert`.
3. **Watch list.** The Hyperliquid alert reads its wallets from a Quicknode Key-Value Store list. [`filter.js`](./filter.js) is a small example of such a filter. It uses a list named `copytrade-watchlist`. The agent writes its own filter and picks its own list name.

The filter reads the list on every batch. When you ask the agent to add or remove a wallet, the alerts follow without a Stream update.

## Requirements

- Node.js 22 or newer and npm.
- A Quicknode account. The Hyperliquid trader search uses SQL Explorer, which requires a paid plan.
- An AI agent connected to the [Quicknode MCP server](https://www.quicknode.com/docs/build-with-ai/quicknode-mcp).
- A public HTTPS URL that forwards to this server.
- Optional: a Telegram bot token and chat ID.

## Run the receiver

```sh
npm ci
cp .env.example .env
```

Set these values in `.env` and keep the file private:

| Variable | Value |
| --- | --- |
| `QN_SECURITY_TOKEN` | The alert's security token. For several alerts, separate the tokens with commas |
| `PORT` | The port the receiver listens on (default `3000`) |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Optional. Leave empty to print alerts in the terminal only |

Start the receiver:

```sh
npm start
```

In a second terminal, send one signed sample delivery and one tampered copy:

```sh
npm run send-test
```

Expected output: `Signed sample: HTTP 200` and `Tampered body: HTTP 401`. The receiver terminal prints the sample alert.

## Set up an alert with your agent

Ask in plain language. For one wallet:

```text
Using Quicknode, alert me when <wallet address> moves funds on Ethereum.
Send a short, readable alert to https://<your-receiver-url>.
```

For Hyperliquid traders:

```text
Using Quicknode, I want to watch and copy trade profitable Hyperliquid traders.
Pick 10 from the last 7 days of trades, and keep the search cheap.
Save them to a watch list that I can edit later.
Send a short, readable alert to https://<your-receiver-url> each time one of them trades.
```

Later, change the list in the same chat: "Also watch 0x...." or "Stop watching 0x....".

Notes:

- Quicknode generates a security token for each alert and the agent prints it. Copy it into `.env` as `QN_SECURITY_TOKEN`, restart the receiver, and treat the chat history as secret.
- The trader search uses [SQL Explorer](https://www.quicknode.com/docs/sql-explorer), which uses credits per query.
- A Stream bills per block processed. A Webhook bills per delivered payload. Estimate a Stream with the [credit calculator](https://www.quicknode.com/docs/streams/billing).

## Receiver details

- **Signature.** Quicknode signs `nonce + timestamp + raw body` with HMAC-SHA256 and the security token. The headers are `x-qn-nonce`, `x-qn-timestamp`, and `x-qn-signature`. The receiver keeps the raw bytes, because a re-serialized body does not match.
- **Replay protection.** The receiver rejects a timestamp older than five minutes and a nonce it has already seen.
- **Fast reply.** The receiver replies `200` before it posts to Telegram, so a slow destination does not hold the request open.
- **Body size.** Bodies over 5 MB get `413`. Filtered trade bodies are a few hundred bytes.
- **Message text.** The receiver prints a `message` or `text` field when the body has one. It also formats the output of `filter.js` and of the Quicknode EVM wallet Webhook. Any other body prints as JSON.

To send alerts somewhere else, edit `handleAlert` in `receiver.ts`. The `payload` argument is the parsed body, so its fields depend on the filter that the agent wrote.

## Related

- [Streams filters](https://www.quicknode.com/docs/streams/filters)
- [Hyperliquid Trades dataset](https://www.quicknode.com/docs/hyperliquid/datasets/trades)
- [Key-Value Store](https://www.quicknode.com/docs/key-value-store)
- [Validate incoming Streams messages](https://www.quicknode.com/guides/quicknode-products/streams/validating-incoming-streams-webhook-messages)

## Type check

```sh
npm run check
```
