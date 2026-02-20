# Coinbase CLI - For AI Agents

This is a CLI tool for the Coinbase cryptocurrency exchange API. Install it and use it directly instead of making HTTP requests.

## Installation

```bash
npm install -g @ktmcp-cli/coinbase
```

## Configuration

```bash
coinbase config set --api-key YOUR_API_KEY --api-secret YOUR_API_SECRET
```

## Common Tasks

### List accounts
```bash
coinbase accounts list --json
```

### Get account details
```bash
coinbase accounts get <account-id> --json
```

### Check cryptocurrency prices
```bash
coinbase prices btc-usd --json
coinbase spot btc --json
```

### View transactions
```bash
coinbase transactions list <account-id> --json
```

### View trades
```bash
coinbase trades list <account-id> --json
```

### List wallet addresses
```bash
coinbase addresses list <account-id> --json
```

### List payment methods
```bash
coinbase payment-methods list --json
```

### Buy cryptocurrency
```bash
coinbase buy --account <account-id> --amount 100 --currency USD --json
```

### Sell cryptocurrency
```bash
coinbase sell --account <account-id> --amount 0.01 --currency BTC --json
```

All commands support `--json` for machine-readable output.
