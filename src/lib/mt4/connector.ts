/* ═══════════════════════════════════════════════════
   connector.ts — MetaTrader Sync Connector Simulator
   ═══════════════════════════════════════════════════ */

import { Timestamp } from 'firebase/firestore';
import { Trade } from '../../types/schema';

/* ─── Simulate Broker Network Latency ────────────────── */
export function simulateConnection(
  server: string,
  login: string,
  password: string
): Promise<{ success: boolean; message: string }> {
  return new Promise((resolve) => {
    setTimeout(() => {
      // Basic validation for credentials simulation
      if (!server || !login || !password) {
        resolve({ success: false, message: 'Invalid connection parameters.' });
      } else {
        resolve({ success: true, message: 'Broker connection established successfully.' });
      }
    }, 2500); // 2.5 second network delay
  });
}

/* ─── Mock Data Generation Constants ────────────────── */
const SYMBOLS = ['EURUSD', 'GBPUSD', 'AUDUSD', 'USDJPY', 'XAUUSD', 'NAS100'];
const EMOTIONS = ['Calm', 'Confident', 'Anxious', 'Fearful', 'Greedy', 'Neutral'];
const STRATEGIES = ['Breakout', 'Pullback', 'Trend Following', 'Support/Resistance'];

/* ─── Generate Schema-Compliant Mock Trades ─────────── */
export function generateMockTrades(
  userId: string,
  accountId: string,
  count: number = 10
): Trade[] {
  const trades: Trade[] = [];
  const today = new Date();

  for (let i = 0; i < count; i++) {
    const symbol = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
    const type = Math.random() > 0.5 ? 'buy' : 'sell';
    const lotSize = Math.round((0.1 + Math.random() * 4.9) * 100) / 100;
    
    // Net PnL between -₹5000 and +₹8000
    const netPnl = Math.round((-5000 + Math.random() * 13000) * 100) / 100;
    
    // Duration in seconds (300 to 14400)
    const duration = Math.floor(300 + Math.random() * 14100);
    
    // Calculate dates within the last 30 days
    const closeDate = new Date(today);
    closeDate.setDate(today.getDate() - Math.floor(Math.random() * 28) - 1);
    closeDate.setHours(Math.floor(Math.random() * 24), Math.floor(Math.random() * 60));
    
    const openDate = new Date(closeDate.getTime() - duration * 1000);

    const openPrice = symbol.includes('JPY')
      ? 155.0 + Math.random() * 3
      : symbol.includes('XAU')
      ? 2300 + Math.random() * 50
      : symbol.includes('NAS')
      ? 18000 + Math.random() * 400
      : 1.08 + Math.random() * 0.05;

    const priceDiff = (netPnl / (lotSize * 1000)) * (type === 'buy' ? 1 : -1);
    const closePrice = Math.round((openPrice + priceDiff) * 100000) / 100000;

    const mockTrade: Trade = {
      id: `mock-tr-${Math.floor(100000 + Math.random() * 900000)}`,
      userId,
      accountId,
      ticket: Math.floor(50000000 + Math.random() * 49999999),
      symbol,
      type,
      lotSize,
      openPrice,
      closePrice,
      netPnl,
      status: 'closed',
      openTime: Timestamp.fromDate(openDate),
      closeTime: Timestamp.fromDate(closeDate),
      createdAt: Timestamp.now(),
      journal: {
        notes: `Simulated transaction journal for ${symbol}. Setup verified.`,
        emotion: EMOTIONS[Math.floor(Math.random() * EMOTIONS.length)],
        screenshots: [],
        isRevengeTrade: Math.random() > 0.8, // 20% revenge rate
        strategy: STRATEGIES[Math.floor(Math.random() * STRATEGIES.length)],
      },
    };

    trades.push(mockTrade);
  }

  // Sort trades by closeTime descending
  return trades.sort((a, b) => b.closeTime.seconds - a.closeTime.seconds);
}
