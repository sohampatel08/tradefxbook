import { Trade, SessionType } from '../types/trade';

export function calculatePnL(openPrice: number, closePrice: number, lotSize: number, type: 'buy' | 'sell', pipValue: number = 10): number {
  const direction = type === 'buy' ? 1 : -1;
  return (closePrice - openPrice) * direction * lotSize * pipValue * 100000;
}

export function calculatePips(openPrice: number, closePrice: number, type: 'buy' | 'sell', symbol: string): number {
  const direction = type === 'buy' ? 1 : -1;
  const pipMultiplier = symbol.includes('JPY') ? 100 : 10000;
  if (symbol.includes('XAU')) return (closePrice - openPrice) * direction * 10;
  if (symbol.includes('BTC') || symbol.includes('NAS') || symbol.includes('US30')) return (closePrice - openPrice) * direction;
  return (closePrice - openPrice) * direction * pipMultiplier;
}

export function calculateWinRate(trades: Trade[]): number {
  if (trades.length === 0) return 0;
  const wins = trades.filter(t => t.pnl > 0).length;
  return (wins / trades.length) * 100;
}

export function calculateProfitFactor(trades: Trade[]): number {
  const grossProfit = trades.filter(t => t.pnl > 0).reduce((sum, t) => sum + t.pnl, 0);
  const grossLoss = Math.abs(trades.filter(t => t.pnl < 0).reduce((sum, t) => sum + t.pnl, 0));
  if (grossLoss === 0) return grossProfit > 0 ? Infinity : 0;
  return grossProfit / grossLoss;
}

export function calculateExpectancy(trades: Trade[]): number {
  if (trades.length === 0) return 0;
  const winRate = calculateWinRate(trades) / 100;
  const avgWin = calculateAvgWin(trades);
  const avgLoss = Math.abs(calculateAvgLoss(trades));
  if (avgLoss === 0) return avgWin;
  return (winRate * avgWin) - ((1 - winRate) * avgLoss);
}

export function calculateAvgWin(trades: Trade[]): number {
  const wins = trades.filter(t => t.pnl > 0);
  if (wins.length === 0) return 0;
  return wins.reduce((sum, t) => sum + t.pnl, 0) / wins.length;
}

export function calculateAvgLoss(trades: Trade[]): number {
  const losses = trades.filter(t => t.pnl < 0);
  if (losses.length === 0) return 0;
  return losses.reduce((sum, t) => sum + t.pnl, 0) / losses.length;
}

export function calculateAvgRiskReward(trades: Trade[]): number {
  const avgWin = calculateAvgWin(trades);
  const avgLoss = Math.abs(calculateAvgLoss(trades));
  if (avgLoss === 0) return 0;
  return avgWin / avgLoss;
}

export function calculateDrawdown(equityCurve: number[]): { maxDrawdown: number; maxDrawdownPercent: number } {
  let peak = equityCurve[0] || 0;
  let maxDrawdown = 0;
  let maxDrawdownPercent = 0;

  for (const equity of equityCurve) {
    if (equity > peak) peak = equity;
    const drawdown = peak - equity;
    const drawdownPercent = peak > 0 ? (drawdown / peak) * 100 : 0;
    if (drawdown > maxDrawdown) {
      maxDrawdown = drawdown;
      maxDrawdownPercent = drawdownPercent;
    }
  }

  return { maxDrawdown, maxDrawdownPercent };
}

export function calculateEquityCurve(trades: Trade[], initialBalance: number = 10000): number[] {
  const sortedTrades = [...trades].sort((a, b) => new Date(a.closeTime).getTime() - new Date(b.closeTime).getTime());
  const curve: number[] = [initialBalance];
  let balance = initialBalance;
  for (const trade of sortedTrades) {
    balance += trade.pnl;
    curve.push(balance);
  }
  return curve;
}

export function calculateSharpeRatio(trades: Trade[], riskFreeRate: number = 0.02): number {
  if (trades.length < 2) return 0;
  const returns = trades.map(t => t.pnl);
  const avgReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length;
  const variance = returns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) / (returns.length - 1);
  const stdDev = Math.sqrt(variance);
  if (stdDev === 0) return 0;
  return ((avgReturn * 252) - riskFreeRate) / (stdDev * Math.sqrt(252));
}

export function calculateStreaks(trades: Trade[]): { longestWinStreak: number; longestLoseStreak: number } {
  let currentWinStreak = 0;
  let currentLoseStreak = 0;
  let longestWinStreak = 0;
  let longestLoseStreak = 0;

  for (const trade of trades) {
    if (trade.pnl > 0) {
      currentWinStreak++;
      currentLoseStreak = 0;
      longestWinStreak = Math.max(longestWinStreak, currentWinStreak);
    } else {
      currentLoseStreak++;
      currentWinStreak = 0;
      longestLoseStreak = Math.max(longestLoseStreak, currentLoseStreak);
    }
  }

  return { longestWinStreak, longestLoseStreak };
}

export function detectSession(time: Date): SessionType {
  const utcHour = time.getUTCHours();
  if (utcHour >= 0 && utcHour < 8) return 'asian';
  if (utcHour >= 8 && utcHour < 12) return 'london';
  if (utcHour >= 12 && utcHour < 17) return 'overlap';
  return 'newyork';
}



export function formatCurrency(value: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

export function formatPips(value: number): string {
  return `${value >= 0 ? '+' : ''}${value.toFixed(1)}`;
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
  return `${Math.floor(seconds / 86400)}d ${Math.floor((seconds % 86400) / 3600)}h`;
}
