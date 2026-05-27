/**
 * MT4/MT5 Mock Connector Service
 * Simulates real-time trade sync from MetaTrader broker accounts.
 * In production, this would connect via MQL5 Web API or broker APIs.
 */

import { Trade, BrokerAccount, CandleData, TradeType, AssetType, SessionType, TradeSource } from '../types/trade';
import { detectSession } from '../utils/calculations';
import { generateMockCandles } from '../mock/data';

// ─── Types ───────────────────────────────────────────
export interface ConnectionConfig {
  platform: 'MT4' | 'MT5';
  brokerName: string;
  serverAddress: string;
  accountNumber: string;
  investorPassword: string;
}

export interface ConnectionResult {
  success: boolean;
  accountId?: string;
  balance?: number;
  equity?: number;
  leverage?: string;
  currency?: string;
  error?: string;
}

export interface SyncResult {
  newTrades: Trade[];
  openPositions: Trade[];
  accountBalance: number;
  accountEquity: number;
  lastSyncTime: Date;
}

// ─── Simulated symbols ──────────────────────────────
const SYMBOLS: { symbol: string; assetType: AssetType; pipSize: number; basePrice: number }[] = [
  { symbol: 'EURUSD', assetType: 'forex', pipSize: 0.0001, basePrice: 1.0850 },
  { symbol: 'GBPJPY', assetType: 'forex', pipSize: 0.01, basePrice: 193.50 },
  { symbol: 'GBPUSD', assetType: 'forex', pipSize: 0.0001, basePrice: 1.2720 },
  { symbol: 'USDJPY', assetType: 'forex', pipSize: 0.01, basePrice: 157.30 },
  { symbol: 'XAUUSD', assetType: 'commodity', pipSize: 0.01, basePrice: 2345.00 },
  { symbol: 'XAGUSD', assetType: 'commodity', pipSize: 0.001, basePrice: 29.50 },
  { symbol: 'BTCUSD', assetType: 'crypto', pipSize: 1, basePrice: 68000 },
  { symbol: 'NAS100', assetType: 'index', pipSize: 0.01, basePrice: 19050 },
  { symbol: 'US30', assetType: 'index', pipSize: 0.01, basePrice: 39200 },
];

// ─── Helper Functions ────────────────────────────────
function randomBetween(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function randomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateTicket(): number {
  return Math.floor(Math.random() * 900000) + 100000;
}

// ─── Mock Connection ─────────────────────────────────
/**
 * Simulates connecting to a MetaTrader broker.
 * In production: validates investor password against broker's server
 */
export async function connectBroker(config: ConnectionConfig): Promise<ConnectionResult> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 2000));

  // Simulate validation failures (10% chance)
  if (Math.random() < 0.1) {
    return {
      success: false,
      error: 'Invalid investor password or server address. Please check your credentials.',
    };
  }

  // Simulate server not found (5% chance)
  if (Math.random() < 0.05) {
    return {
      success: false,
      error: `Server "${config.serverAddress}" not found. Please verify the server address.`,
    };
  }

  // Successful connection
  return {
    success: true,
    accountId: `${config.platform.toLowerCase()}_${config.accountNumber}`,
    balance: randomBetween(5000, 150000),
    equity: randomBetween(5000, 155000),
    leverage: randomChoice(['1:30', '1:100', '1:200', '1:500']),
    currency: 'USD',
  };
}

/**
 * Simulates disconnecting from a MetaTrader broker.
 */
export async function disconnectBroker(accountId: string): Promise<{ success: boolean }> {
  await new Promise(resolve => setTimeout(resolve, 500));
  return { success: true };
}

// ─── Mock Trade Sync ─────────────────────────────────
/**
 * Simulates syncing trade history from a connected MT4/MT5 account.
 * Generates realistic-looking trades with proper pricing.
 */
export function syncTrades(
  userId: string,
  accountId: string,
  platform: 'MT4' | 'MT5',
  count: number = 5
): SyncResult {
  const now = new Date();
  const trades: Trade[] = [];

  for (let i = 0; i < count; i++) {
    const symInfo = randomChoice(SYMBOLS);
    const type: TradeType = Math.random() > 0.5 ? 'buy' : 'sell';
    const lotSize = randomChoice([0.01, 0.02, 0.05, 0.10, 0.20, 0.30, 0.50, 1.00]);

    // Random open/close times in the last 7 days
    const openTime = new Date(now.getTime() - randomBetween(3600000, 604800000));
    const duration = randomBetween(300, 86400); // 5 min to 24h
    const closeTime = new Date(openTime.getTime() + duration * 1000);

    // Simulated prices with realistic spread
    const spread = symInfo.pipSize * randomBetween(1, 5);
    const openPrice = symInfo.basePrice + (Math.random() - 0.5) * symInfo.basePrice * 0.02;
    const movement = (Math.random() - 0.45) * symInfo.basePrice * 0.005;
    const closePrice = openPrice + movement;

    // P&L calculation
    const direction = type === 'buy' ? 1 : -1;
    const pips = ((closePrice - openPrice) * direction) / symInfo.pipSize;
    const pipValue = symInfo.assetType === 'forex' ? 10 : symInfo.assetType === 'commodity' ? 1 : 0.1;
    const pnl = pips * pipValue * lotSize;

    const session = detectSession(openTime);
    const strategies = ['Breakout', 'Scalp', 'Pattern', 'Trend Following', 'Support/Resistance', 'Fibonacci', 'Gap Trading'];
    const emotions = ['calm', 'confident', 'anxious', 'fearful', 'greedy', 'neutral'] as const;

    const trade: Trade = {
      id: `sync_${Date.now()}_${i}`,
      userId,
      accountId,
      ticket: generateTicket(),
      symbol: symInfo.symbol,
      assetType: symInfo.assetType,
      type,
      lotSize,
      openPrice: Number(openPrice.toFixed(symInfo.pipSize < 0.01 ? 5 : 2)),
      closePrice: Number(closePrice.toFixed(symInfo.pipSize < 0.01 ? 5 : 2)),
      stopLoss: type === 'buy' ? openPrice - 30 * symInfo.pipSize : openPrice + 30 * symInfo.pipSize,
      takeProfit: type === 'buy' ? openPrice + 60 * symInfo.pipSize : openPrice - 60 * symInfo.pipSize,
      openTime,
      closeTime,
      commission: -(Math.random() * 5 + 1),
      swap: (Math.random() - 0.5) * 2,
      pnl: Number(pnl.toFixed(2)),
      pnlPips: Number(pips.toFixed(1)),
      duration,
      status: 'closed',
      journal: {
        notes: '',
        strategy: randomChoice(strategies),
        setupType: '',
        emotion: randomChoice([...emotions]),
        rating: 0,
        screenshots: [],
        preTradeChecklist: [],
        tags: [],
        isRevengeTrade: Math.random() < 0.1,
      },
      session,
      source: (platform === 'MT4' ? 'mt4_sync' : 'mt5_sync') as TradeSource,
      createdAt: closeTime,
      updatedAt: closeTime,
    };

    trades.push(trade);
  }

  // Generate 0-2 open positions
  const openPositions: Trade[] = [];
  const openCount = Math.floor(Math.random() * 3);
  for (let i = 0; i < openCount; i++) {
    const symInfo = randomChoice(SYMBOLS);
    const type: TradeType = Math.random() > 0.5 ? 'buy' : 'sell';
    const openTime = new Date(now.getTime() - randomBetween(3600000, 86400000));
    const openPrice = symInfo.basePrice + (Math.random() - 0.5) * symInfo.basePrice * 0.01;
    const currentPrice = openPrice + (Math.random() - 0.45) * symInfo.basePrice * 0.002;
    const direction = type === 'buy' ? 1 : -1;
    const pips = ((currentPrice - openPrice) * direction) / symInfo.pipSize;
    const lotSize = randomChoice([0.05, 0.10, 0.20, 0.50]);

    openPositions.push({
      id: `open_${Date.now()}_${i}`,
      userId,
      accountId,
      ticket: generateTicket(),
      symbol: symInfo.symbol,
      assetType: symInfo.assetType,
      type,
      lotSize,
      openPrice: Number(openPrice.toFixed(5)),
      closePrice: Number(currentPrice.toFixed(5)),
      stopLoss: type === 'buy' ? openPrice - 40 * symInfo.pipSize : openPrice + 40 * symInfo.pipSize,
      takeProfit: type === 'buy' ? openPrice + 80 * symInfo.pipSize : openPrice - 80 * symInfo.pipSize,
      openTime,
      closeTime: new Date(0),
      commission: 0,
      swap: 0,
      pnl: Number((pips * 10 * lotSize).toFixed(2)),
      pnlPips: Number(pips.toFixed(1)),
      duration: (now.getTime() - openTime.getTime()) / 1000,
      status: 'open',
      journal: { notes: '', strategy: '', setupType: '', emotion: 'neutral', rating: 0, screenshots: [], preTradeChecklist: [], tags: [], isRevengeTrade: false },
      session: detectSession(openTime),
      source: (platform === 'MT4' ? 'mt4_sync' : 'mt5_sync') as TradeSource,
      createdAt: openTime,
      updatedAt: now,
    });
  }

  return {
    newTrades: trades.sort((a, b) => new Date(b.closeTime).getTime() - new Date(a.closeTime).getTime()),
    openPositions,
    accountBalance: randomBetween(10000, 100000),
    accountEquity: randomBetween(10000, 105000),
    lastSyncTime: now,
  };
}

/**
 * Simulates fetching live price data for a symbol
 */
export function getLivePrice(symbol: string): { bid: number; ask: number; spread: number } {
  const symInfo = SYMBOLS.find(s => s.symbol === symbol) || SYMBOLS[0];
  const currentPrice = symInfo.basePrice + (Math.random() - 0.5) * symInfo.basePrice * 0.001;
  const spreadPips = randomBetween(1, 4);
  const spread = spreadPips * symInfo.pipSize;

  return {
    bid: Number(currentPrice.toFixed(5)),
    ask: Number((currentPrice + spread).toFixed(5)),
    spread: Number(spread.toFixed(5)),
  };
}

/**
 * Simulates a periodic sync check
 * Returns true if new trades are available
 */
export function checkForNewTrades(): boolean {
  return Math.random() < 0.3; // 30% chance of new trades each check
}
