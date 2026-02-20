import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { getConfig, setConfig, getAllConfig, isConfigured } from './config.js';
import {
  listAccounts, getAccount, createAccount,
  listTransactions, getTransaction, sendMoney,
  getSpotPrice, getBuyPrice, getSellPrice,
  getExchangeRates,
  listBuys, getBuy, placeBuyOrder, commitBuy,
  listSells, getSell, placeSellOrder, commitSell,
  listPaymentMethods, getPaymentMethod,
  listDeposits, getDeposit, depositFunds,
  listWithdrawals, getWithdrawal, withdrawFunds,
  getCurrentUser, getUserAuth,
  getCurrencies,
  getTime
} from './api.js';

const program = new Command();

function printSuccess(message) {
  console.log(chalk.green('✓') + ' ' + message);
}

function printError(message) {
  console.error(chalk.red('✗') + ' ' + message);
}

function printJson(data) {
  console.log(JSON.stringify(data, null, 2));
}

async function withSpinner(message, fn) {
  const spinner = ora(message).start();
  try {
    const result = await fn();
    spinner.stop();
    return result;
  } catch (error) {
    spinner.stop();
    throw error;
  }
}

function requireAuth() {
  if (!isConfigured()) {
    printError('API key not configured.');
    console.log('\nRun the following to configure:');
    console.log(chalk.cyan('  coinbase config set --api-key YOUR_API_KEY'));
    console.log('\nGet an API key at: https://coinbase.com/settings/api');
    process.exit(1);
  }
}

program
  .name('coinbase')
  .description(chalk.bold('Coinbase CLI') + ' - Cryptocurrency exchange platform')
  .version('1.0.0');

// CONFIG
const configCmd = program.command('config').description('Manage CLI configuration');

configCmd
  .command('set')
  .description('Set configuration values')
  .option('--api-key <key>', 'API key')
  .option('--api-secret <secret>', 'API secret (optional)')
  .action((opts) => {
    if (opts.apiKey) {
      setConfig('apiKey', opts.apiKey);
      printSuccess('API key configured');
    }
    if (opts.apiSecret) {
      setConfig('apiSecret', opts.apiSecret);
      printSuccess('API secret configured');
    }
  });

configCmd
  .command('show')
  .description('Show current configuration')
  .action(() => {
    const config = getAllConfig();
    console.log(chalk.bold('Current configuration:'));
    console.log(JSON.stringify({
      ...config,
      apiKey: config.apiKey ? '***' : '',
      apiSecret: config.apiSecret ? '***' : ''
    }, null, 2));
  });

// USER
program
  .command('user')
  .description('Get current user information')
  .option('--json', 'Output as JSON')
  .action(async (opts) => {
    requireAuth();
    try {
      const data = await withSpinner('Fetching user info...', () => getCurrentUser());
      if (opts.json) {
        printJson(data);
      } else {
        printSuccess('User information:');
        console.log(`  ID: ${data.data.id}`);
        console.log(`  Name: ${data.data.name}`);
        console.log(`  Email: ${data.data.email || 'N/A'}`);
        console.log(`  Country: ${data.data.country?.name || 'N/A'}`);
      }
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

// ACCOUNTS
const accountCmd = program.command('accounts').description('Manage accounts');

accountCmd
  .command('list')
  .description('List all accounts')
  .option('--json', 'Output as JSON')
  .action(async (opts) => {
    requireAuth();
    try {
      const data = await withSpinner('Fetching accounts...', () => listAccounts());
      if (opts.json) {
        printJson(data);
      } else {
        printSuccess(`Found ${data.data?.length || 0} accounts`);
        if (data.data) {
          data.data.forEach(account => {
            console.log(`\n${chalk.bold(account.name)}`);
            console.log(`  ID: ${account.id}`);
            console.log(`  Balance: ${account.balance?.amount} ${account.balance?.currency}`);
            console.log(`  Type: ${account.type}`);
          });
        }
      }
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

accountCmd
  .command('get <id>')
  .description('Get account details')
  .option('--json', 'Output as JSON')
  .action(async (id, opts) => {
    requireAuth();
    try {
      const data = await withSpinner('Fetching account...', () => getAccount(id));
      if (opts.json) {
        printJson(data);
      } else {
        console.log(`\n${chalk.bold('Account')}: ${data.data.name}`);
        console.log(`  ID: ${data.data.id}`);
        console.log(`  Balance: ${data.data.balance?.amount} ${data.data.balance?.currency}`);
        console.log(`  Type: ${data.data.type}`);
        console.log(`  Primary: ${data.data.primary || false}`);
      }
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

accountCmd
  .command('create')
  .description('Create a new account')
  .requiredOption('-n, --name <name>', 'Account name')
  .option('--json', 'Output as JSON')
  .action(async (opts) => {
    requireAuth();
    try {
      const accountData = { name: opts.name };
      const data = await withSpinner('Creating account...', () => createAccount(accountData));
      if (opts.json) {
        printJson(data);
      } else {
        printSuccess('Account created successfully');
        console.log(`  ID: ${data.data.id}`);
        console.log(`  Name: ${data.data.name}`);
      }
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

// TRANSACTIONS
const txCmd = program.command('transactions').description('Manage transactions');

txCmd
  .command('list <accountId>')
  .description('List transactions for an account')
  .option('--limit <number>', 'Limit number of transactions')
  .option('--json', 'Output as JSON')
  .action(async (accountId, opts) => {
    requireAuth();
    try {
      const params = {};
      if (opts.limit) params.limit = opts.limit;

      const data = await withSpinner('Fetching transactions...', () => listTransactions(accountId, params));
      if (opts.json) {
        printJson(data);
      } else {
        printSuccess(`Found ${data.data?.length || 0} transactions`);
        if (data.data) {
          data.data.forEach(tx => {
            console.log(`\n${chalk.bold(tx.type)}: ${tx.id}`);
            console.log(`  Amount: ${tx.amount?.amount} ${tx.amount?.currency}`);
            console.log(`  Status: ${tx.status}`);
            console.log(`  Created: ${tx.created_at}`);
          });
        }
      }
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

txCmd
  .command('get <accountId> <txId>')
  .description('Get transaction details')
  .option('--json', 'Output as JSON')
  .action(async (accountId, txId, opts) => {
    requireAuth();
    try {
      const data = await withSpinner('Fetching transaction...', () => getTransaction(accountId, txId));
      if (opts.json) {
        printJson(data);
      } else {
        console.log(`\n${chalk.bold('Transaction')}: ${data.data.id}`);
        console.log(`  Type: ${data.data.type}`);
        console.log(`  Amount: ${data.data.amount?.amount} ${data.data.amount?.currency}`);
        console.log(`  Status: ${data.data.status}`);
        console.log(`  Created: ${data.data.created_at}`);
      }
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

// PRICES
const priceCmd = program.command('prices').description('Get cryptocurrency prices');

priceCmd
  .command('spot <pair>')
  .description('Get spot price (e.g., BTC-USD)')
  .option('--json', 'Output as JSON')
  .action(async (pair, opts) => {
    try {
      const data = await withSpinner('Fetching spot price...', () => getSpotPrice(pair));
      if (opts.json) {
        printJson(data);
      } else {
        printSuccess(`Spot price for ${pair}:`);
        console.log(`  ${data.data.amount} ${data.data.currency}`);
      }
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

priceCmd
  .command('buy <pair>')
  .description('Get buy price (e.g., BTC-USD)')
  .option('--json', 'Output as JSON')
  .action(async (pair, opts) => {
    try {
      const data = await withSpinner('Fetching buy price...', () => getBuyPrice(pair));
      if (opts.json) {
        printJson(data);
      } else {
        printSuccess(`Buy price for ${pair}:`);
        console.log(`  ${data.data.amount} ${data.data.currency}`);
      }
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

priceCmd
  .command('sell <pair>')
  .description('Get sell price (e.g., BTC-USD)')
  .option('--json', 'Output as JSON')
  .action(async (pair, opts) => {
    try {
      const data = await withSpinner('Fetching sell price...', () => getSellPrice(pair));
      if (opts.json) {
        printJson(data);
      } else {
        printSuccess(`Sell price for ${pair}:`);
        console.log(`  ${data.data.amount} ${data.data.currency}`);
      }
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

// EXCHANGE RATES
program
  .command('rates')
  .description('Get exchange rates')
  .option('-c, --currency <code>', 'Base currency (default: USD)', 'USD')
  .option('--json', 'Output as JSON')
  .action(async (opts) => {
    try {
      const data = await withSpinner('Fetching exchange rates...', () => getExchangeRates(opts.currency));
      if (opts.json) {
        printJson(data);
      } else {
        printSuccess(`Exchange rates (base: ${data.data.currency}):`);
        const rates = Object.entries(data.data.rates).slice(0, 20);
        rates.forEach(([currency, rate]) => {
          console.log(`  ${currency}: ${rate}`);
        });
        if (Object.keys(data.data.rates).length > 20) {
          console.log(`  ... and ${Object.keys(data.data.rates).length - 20} more`);
        }
      }
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

// BUYS
const buyCmd = program.command('buys').description('Manage buy orders');

buyCmd
  .command('list <accountId>')
  .description('List buy orders')
  .option('--json', 'Output as JSON')
  .action(async (accountId, opts) => {
    requireAuth();
    try {
      const data = await withSpinner('Fetching buys...', () => listBuys(accountId));
      if (opts.json) {
        printJson(data);
      } else {
        printSuccess(`Found ${data.data?.length || 0} buy orders`);
        if (data.data) {
          data.data.forEach(buy => {
            console.log(`\n${chalk.bold(buy.id)}`);
            console.log(`  Amount: ${buy.amount?.amount} ${buy.amount?.currency}`);
            console.log(`  Total: ${buy.total?.amount} ${buy.total?.currency}`);
            console.log(`  Status: ${buy.status}`);
          });
        }
      }
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

buyCmd
  .command('create <accountId>')
  .description('Place a buy order')
  .requiredOption('-a, --amount <amount>', 'Amount to buy')
  .requiredOption('-c, --currency <currency>', 'Currency (e.g., BTC)')
  .option('--commit', 'Commit the order immediately')
  .option('--json', 'Output as JSON')
  .action(async (accountId, opts) => {
    requireAuth();
    try {
      const orderData = {
        amount: opts.amount,
        currency: opts.currency,
        commit: opts.commit || false
      };

      const data = await withSpinner('Placing buy order...', () => placeBuyOrder(accountId, orderData));
      if (opts.json) {
        printJson(data);
      } else {
        printSuccess('Buy order placed successfully');
        console.log(`  Order ID: ${data.data.id}`);
        console.log(`  Amount: ${data.data.amount?.amount} ${data.data.amount?.currency}`);
        console.log(`  Total: ${data.data.total?.amount} ${data.data.total?.currency}`);
        console.log(`  Status: ${data.data.status}`);
      }
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

// SELLS
const sellCmd = program.command('sells').description('Manage sell orders');

sellCmd
  .command('list <accountId>')
  .description('List sell orders')
  .option('--json', 'Output as JSON')
  .action(async (accountId, opts) => {
    requireAuth();
    try {
      const data = await withSpinner('Fetching sells...', () => listSells(accountId));
      if (opts.json) {
        printJson(data);
      } else {
        printSuccess(`Found ${data.data?.length || 0} sell orders`);
        if (data.data) {
          data.data.forEach(sell => {
            console.log(`\n${chalk.bold(sell.id)}`);
            console.log(`  Amount: ${sell.amount?.amount} ${sell.amount?.currency}`);
            console.log(`  Total: ${sell.total?.amount} ${sell.total?.currency}`);
            console.log(`  Status: ${sell.status}`);
          });
        }
      }
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

sellCmd
  .command('create <accountId>')
  .description('Place a sell order')
  .requiredOption('-a, --amount <amount>', 'Amount to sell')
  .requiredOption('-c, --currency <currency>', 'Currency (e.g., BTC)')
  .option('--commit', 'Commit the order immediately')
  .option('--json', 'Output as JSON')
  .action(async (accountId, opts) => {
    requireAuth();
    try {
      const orderData = {
        amount: opts.amount,
        currency: opts.currency,
        commit: opts.commit || false
      };

      const data = await withSpinner('Placing sell order...', () => placeSellOrder(accountId, orderData));
      if (opts.json) {
        printJson(data);
      } else {
        printSuccess('Sell order placed successfully');
        console.log(`  Order ID: ${data.data.id}`);
        console.log(`  Amount: ${data.data.amount?.amount} ${data.data.amount?.currency}`);
        console.log(`  Total: ${data.data.total?.amount} ${data.data.total?.currency}`);
        console.log(`  Status: ${data.data.status}`);
      }
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

// PAYMENT METHODS
const paymentCmd = program.command('payment-methods').description('Manage payment methods');

paymentCmd
  .command('list')
  .description('List payment methods')
  .option('--json', 'Output as JSON')
  .action(async (opts) => {
    requireAuth();
    try {
      const data = await withSpinner('Fetching payment methods...', () => listPaymentMethods());
      if (opts.json) {
        printJson(data);
      } else {
        printSuccess(`Found ${data.data?.length || 0} payment methods`);
        if (data.data) {
          data.data.forEach(pm => {
            console.log(`\n${chalk.bold(pm.name)}`);
            console.log(`  ID: ${pm.id}`);
            console.log(`  Type: ${pm.type}`);
            console.log(`  Currency: ${pm.currency}`);
            console.log(`  Primary: ${pm.primary_buy || pm.primary_sell || false}`);
          });
        }
      }
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

// CURRENCIES
program
  .command('currencies')
  .description('List supported currencies')
  .option('--json', 'Output as JSON')
  .action(async (opts) => {
    try {
      const data = await withSpinner('Fetching currencies...', () => getCurrencies());
      if (opts.json) {
        printJson(data);
      } else {
        printSuccess(`Found ${data.data?.length || 0} currencies`);
        if (data.data) {
          data.data.slice(0, 50).forEach(currency => {
            console.log(`  ${currency.id} - ${currency.name}`);
          });
          if (data.data.length > 50) {
            console.log(`  ... and ${data.data.length - 50} more`);
          }
        }
      }
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

// TIME
program
  .command('time')
  .description('Get server time')
  .option('--json', 'Output as JSON')
  .action(async (opts) => {
    try {
      const data = await withSpinner('Fetching time...', () => getTime());
      if (opts.json) {
        printJson(data);
      } else {
        printSuccess('Server time:');
        console.log(`  ISO: ${data.data.iso}`);
        console.log(`  Epoch: ${data.data.epoch}`);
      }
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

program.parse();
