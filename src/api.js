import axios from 'axios';
import { getConfig } from './config.js';

function getClient() {
  const apiKey = getConfig('apiKey');
  const baseUrl = getConfig('baseUrl') || 'https://api.coinbase.com/v2';

  if (!apiKey) {
    throw new Error('API key not configured. Run: coinbase config set --api-key YOUR_KEY');
  }

  return axios.create({
    baseURL: baseUrl,
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'CB-VERSION': '2023-01-15'
    }
  });
}

async function request(method, endpoint, data = null) {
  const client = getClient();
  try {
    const response = await client.request({
      method,
      url: endpoint,
      data
    });
    return response.data;
  } catch (error) {
    if (error.response?.data?.errors) {
      const errorMsg = error.response.data.errors.map(e => e.message).join(', ');
      throw new Error(`API Error: ${errorMsg}`);
    }
    if (error.response?.data?.message) {
      throw new Error(`API Error: ${error.response.data.message}`);
    }
    throw new Error(`Request failed: ${error.message}`);
  }
}

// Accounts
export async function listAccounts() {
  return await request('GET', '/accounts');
}

export async function getAccount(accountId) {
  return await request('GET', `/accounts/${accountId}`);
}

export async function createAccount(accountData) {
  return await request('POST', '/accounts', accountData);
}

// Transactions
export async function listTransactions(accountId, params = {}) {
  const queryString = new URLSearchParams(params).toString();
  return await request('GET', `/accounts/${accountId}/transactions${queryString ? '?' + queryString : ''}`);
}

export async function getTransaction(accountId, transactionId) {
  return await request('GET', `/accounts/${accountId}/transactions/${transactionId}`);
}

export async function sendMoney(accountId, transactionData) {
  return await request('POST', `/accounts/${accountId}/transactions`, transactionData);
}

// Prices
export async function getSpotPrice(currencyPair, params = {}) {
  const queryString = new URLSearchParams(params).toString();
  return await request('GET', `/prices/${currencyPair}/spot${queryString ? '?' + queryString : ''}`);
}

export async function getBuyPrice(currencyPair) {
  return await request('GET', `/prices/${currencyPair}/buy`);
}

export async function getSellPrice(currencyPair) {
  return await request('GET', `/prices/${currencyPair}/sell`);
}

// Exchange Rates
export async function getExchangeRates(currency = 'USD') {
  return await request('GET', `/exchange-rates?currency=${currency}`);
}

// Buys
export async function listBuys(accountId) {
  return await request('GET', `/accounts/${accountId}/buys`);
}

export async function getBuy(accountId, buyId) {
  return await request('GET', `/accounts/${accountId}/buys/${buyId}`);
}

export async function placeBuyOrder(accountId, orderData) {
  return await request('POST', `/accounts/${accountId}/buys`, orderData);
}

export async function commitBuy(accountId, buyId) {
  return await request('POST', `/accounts/${accountId}/buys/${buyId}/commit`);
}

// Sells
export async function listSells(accountId) {
  return await request('GET', `/accounts/${accountId}/sells`);
}

export async function getSell(accountId, sellId) {
  return await request('GET', `/accounts/${accountId}/sells/${sellId}`);
}

export async function placeSellOrder(accountId, orderData) {
  return await request('POST', `/accounts/${accountId}/sells`, orderData);
}

export async function commitSell(accountId, sellId) {
  return await request('POST', `/accounts/${accountId}/sells/${sellId}/commit`);
}

// Payment Methods
export async function listPaymentMethods() {
  return await request('GET', '/payment-methods');
}

export async function getPaymentMethod(paymentMethodId) {
  return await request('GET', `/payment-methods/${paymentMethodId}`);
}

// Deposits
export async function listDeposits(accountId) {
  return await request('GET', `/accounts/${accountId}/deposits`);
}

export async function getDeposit(accountId, depositId) {
  return await request('GET', `/accounts/${accountId}/deposits/${depositId}`);
}

export async function depositFunds(accountId, depositData) {
  return await request('POST', `/accounts/${accountId}/deposits`, depositData);
}

// Withdrawals
export async function listWithdrawals(accountId) {
  return await request('GET', `/accounts/${accountId}/withdrawals`);
}

export async function getWithdrawal(accountId, withdrawalId) {
  return await request('GET', `/accounts/${accountId}/withdrawals/${withdrawalId}`);
}

export async function withdrawFunds(accountId, withdrawalData) {
  return await request('POST', `/accounts/${accountId}/withdrawals`, withdrawalData);
}

// User
export async function getCurrentUser() {
  return await request('GET', '/user');
}

export async function getUserAuth() {
  return await request('GET', '/user/auth');
}

// Currencies
export async function getCurrencies() {
  return await request('GET', '/currencies');
}

// Time
export async function getTime() {
  return await request('GET', '/time');
}
