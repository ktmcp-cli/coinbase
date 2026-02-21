![Banner](banner.svg)

> "Six months ago, everyone was talking about MCPs. And I was like, screw MCPs. Every MCP would be better as a CLI."
>
> — [Peter Steinberger](https://twitter.com/steipete), Founder of OpenClaw
> [Watch on YouTube (~2:39:00)](https://www.youtube.com/@lexfridman) | [Lex Fridman Podcast #491](https://lexfridman.com/peter-steinberger/)

# Coinbase CLI

> **⚠️ Unofficial CLI** - Not officially sponsored or affiliated with Coinbase.

A production-ready command-line interface for [Coinbase](https://coinbase.com/) — manage crypto accounts, execute trades, check prices, and access your portfolio directly from your terminal.

## Features

- **Account Management** — View accounts and balances
- **Trading** — Buy, sell, and trade cryptocurrencies
- **Price Data** — Get real-time cryptocurrency prices
- **Transaction History** — View transactions and trades
- **Wallet Addresses** — Generate and manage wallet addresses
- **Payment Methods** — Manage payment methods and withdrawals
- **JSON output** — All commands support `--json` for scripting
- **Colorized output** — Clean terminal output with chalk

## Installation

```bash
npm install -g @ktmcp-cli/coinbase
```

## Quick Start

```bash
# Get API credentials at https://coinbase.com/settings/api
coinbase config set --api-key YOUR_API_KEY --api-secret YOUR_API_SECRET

# List accounts
coinbase accounts list

# Check prices
coinbase prices btc-usd

# Get account balance
coinbase accounts get <account-id>

# View transactions
coinbase transactions list <account-id>
```

## Commands

### Config

```bash
coinbase config set --api-key <key> --api-secret <secret>
coinbase config show
```

### Accounts

```bash
coinbase accounts list
coinbase accounts get <id>
coinbase accounts list --json
coinbase accounts get <id> --json
```

### Prices

```bash
coinbase prices btc-usd
coinbase prices eth-usd
coinbase prices <currency-pair>
coinbase prices btc-usd --json
```

### Spot Prices

```bash
coinbase spot btc
coinbase spot eth
coinbase spot <currency>
coinbase spot btc --json
```

### Buy/Sell

```bash
coinbase buy --account <id> --amount <amount> --currency <currency>
coinbase sell --account <id> --amount <amount> --currency <currency>
coinbase buy --account <id> --amount 100 --currency USD --json
```

### Transactions

```bash
coinbase transactions list <account-id>
coinbase transactions get <account-id> <transaction-id>
coinbase transactions list <account-id> --json
```

### Trades

```bash
coinbase trades list <account-id>
coinbase trades get <account-id> <trade-id>
coinbase trades list <account-id> --json
```

### Addresses

```bash
coinbase addresses list <account-id>
coinbase addresses create <account-id>
coinbase addresses get <account-id> <address-id>
coinbase addresses list <account-id> --json
```

### Payment Methods

```bash
coinbase payment-methods list
coinbase payment-methods get <id>
coinbase payment-methods list --json
```

### Withdrawals

```bash
coinbase withdrawals list <account-id>
coinbase withdrawals create --account <id> --amount <amount> --payment-method <id>
coinbase withdrawals list <account-id> --json
```

## JSON Output

All commands support `--json` for structured output:

```bash
coinbase accounts list --json | jq '.[] | select(.currency == "BTC")'
coinbase prices btc-usd --json | jq '.amount'
coinbase transactions list <account-id> --json | jq '.[] | select(.type == "send")'
```

## Why CLI > MCP?

No server to run. No protocol overhead. Just install and go.

- **Simpler** — Just a binary you call directly
- **Composable** — Pipe to `jq`, `grep`, `awk`
- **Scriptable** — Works in cron jobs, CI/CD, shell scripts

## License

MIT — Part of the [Kill The MCP](https://killthemcp.com) project.


---

## Support KTMCP

If you find this CLI useful, we'd greatly appreciate your support! Share your experience on:
- Reddit
- Twitter/X
- Hacker News

**Incentive:** Users who can demonstrate that their support/advocacy helped advance KTMCP will have their feature requests and issues prioritized.

Just be mindful - these are real accounts and real communities. Authentic mentions and genuine recommendations go a long way!

## Support This Project

If you find this CLI useful, we'd appreciate support across Reddit, Twitter, Hacker News, or Moltbook. Please be mindful - these are real community accounts. Contributors who can demonstrate their support helped advance KTMCP will have their PRs and feature requests prioritized.
