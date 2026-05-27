import { Trade } from '../types/trade';

export interface ComputedStats {
  totalTrades: number;
  winRate: number;
  profitFactor: number;
  totalPnl: number;
  letterGrade: string;
}

/**
 * Calculates win rate, profit factor, total trades, and total PnL
 */
export function calculateUserStats(trades: Trade[], fallbackGrade: string = 'N/A'): ComputedStats {
  const closedTrades = trades.filter((t) => t.status === 'closed');
  const totalTrades = closedTrades.length;

  if (totalTrades === 0) {
    return {
      totalTrades: 0,
      winRate: 0,
      profitFactor: 0,
      totalPnl: 0,
      letterGrade: fallbackGrade,
    };
  }

  const winningTrades = closedTrades.filter((t) => t.pnl > 0);
  const winRate = (winningTrades.length / totalTrades) * 100;
  
  const grossProfit = winningTrades.reduce((sum, t) => sum + t.pnl, 0);
  const grossLoss = closedTrades.filter((t) => t.pnl < 0).reduce((sum, t) => sum + Math.abs(t.pnl), 0);
  
  const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : grossProfit > 0 ? 99.9 : 0;
  const totalPnl = closedTrades.reduce((sum, t) => sum + t.pnl + (t.commission || 0) + (t.swap || 0), 0);

  return {
    totalTrades,
    winRate: Math.round(winRate * 10) / 10,
    profitFactor: Math.round(profitFactor * 100) / 100,
    totalPnl: Math.round(totalPnl * 100) / 100,
    letterGrade: fallbackGrade,
  };
}

/**
 * Generates daily equity points to plot on the equity chart
 */
export function calculateEquityCurve(
  trades: Trade[],
  initialBalance: number = 10000
): { date: string; equity: number }[] {
  // Filter closed trades and sort chronologically by closeTime ascending
  const closedTrades = trades
    .filter((t) => t.status === 'closed' && t.closeTime)
    .sort((a, b) => new Date(a.closeTime).getTime() - new Date(b.closeTime).getTime());

  if (closedTrades.length === 0) {
    return [];
  }

  const curve: { date: string; equity: number }[] = [];
  let runningBalance = initialBalance;

  // Add starting point if possible
  if (closedTrades.length > 0) {
    const firstTradeDate = new Date(closedTrades[0].openTime || closedTrades[0].closeTime);
    const dayBefore = new Date(firstTradeDate.getTime() - 86400000);
    curve.push({
      date: dayBefore.toISOString().split('T')[0],
      equity: initialBalance,
    });
  }

  // Map dates to cumulative pnl
  const dailyPnLMap: Record<string, number> = {};
  for (const trade of closedTrades) {
    const dateStr = new Date(trade.closeTime).toISOString().split('T')[0];
    const tradePnl = trade.pnl + (trade.commission || 0) + (trade.swap || 0);
    dailyPnLMap[dateStr] = (dailyPnLMap[dateStr] || 0) + tradePnl;
  }

  // Sort unique dates chronologically
  const sortedDates = Object.keys(dailyPnLMap).sort();

  for (const date of sortedDates) {
    runningBalance += dailyPnLMap[date];
    curve.push({
      date,
      equity: Math.round(runningBalance * 100) / 100,
    });
  }

  return curve;
}

/**
 * Groups net P&L by date for the calendar heatmap
 */
export function calculateDailyPnL(trades: Trade[]): Record<string, number> {
  const closedTrades = trades.filter((t) => t.status === 'closed' && t.closeTime);
  const pnlRecord: Record<string, number> = {};

  for (const trade of closedTrades) {
    const dateStr = new Date(trade.closeTime).toISOString().split('T')[0];
    const netPnl = trade.pnl + (trade.commission || 0) + (trade.swap || 0);
    pnlRecord[dateStr] = (pnlRecord[dateStr] || 0) + netPnl;
  }

  return pnlRecord;
}
