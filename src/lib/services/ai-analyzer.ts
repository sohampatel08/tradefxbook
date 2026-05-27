/**
 * AI Trade Analyzer Service
 * Generates AI-powered trading performance reports.
 * In production, this would call OpenAI/Gemini API.
 * Currently uses rule-based analysis on trade data.
 */

import { Trade, AIReport, BlindSpot, EmotionalPattern, ImprovementAction, Severity, ImpactType } from '../types/trade';
import { calculateWinRate, calculateProfitFactor, calculateAvgWin, calculateAvgLoss, calculateDrawdown, calculateEquityCurve } from '../utils/calculations';

// ─── Grade Calculation ───────────────────────────────
function calculateGrade(score: number): string {
  if (score >= 90) return 'A+';
  if (score >= 85) return 'A';
  if (score >= 80) return 'A-';
  if (score >= 75) return 'B+';
  if (score >= 70) return 'B';
  if (score >= 65) return 'B-';
  if (score >= 60) return 'C+';
  if (score >= 55) return 'C';
  if (score >= 50) return 'C-';
  if (score >= 45) return 'D+';
  if (score >= 40) return 'D';
  return 'F';
}

function calculateOverallScore(trades: Trade[]): number {
  if (trades.length === 0) return 0;

  const winRate = calculateWinRate(trades);
  const pf = calculateProfitFactor(trades);
  const avgWin = calculateAvgWin(trades);
  const avgLoss = Math.abs(calculateAvgLoss(trades));
  const rr = avgLoss > 0 ? avgWin / avgLoss : 0;
  const { maxDrawdownPercent } = calculateDrawdown(calculateEquityCurve(trades));

  // Score components (weighted)
  const winRateScore = Math.min(winRate / 80 * 25, 25); // max 25 pts
  const pfScore = Math.min((pf / 3) * 20, 20); // max 20 pts
  const rrScore = Math.min((rr / 3) * 15, 15); // max 15 pts
  const ddScore = Math.max(15 - maxDrawdownPercent / 2, 0); // max 15 pts
  const consistencyScore = calculateConsistency(trades) * 15; // max 15 pts
  const journalingScore = calculateJournalingScore(trades) * 10; // max 10 pts

  return Math.round(winRateScore + pfScore + rrScore + ddScore + consistencyScore + journalingScore);
}

function calculateConsistency(trades: Trade[]): number {
  if (trades.length < 5) return 0.5;
  const lotSizes = trades.map(t => t.lotSize);
  const avg = lotSizes.reduce((s, l) => s + l, 0) / lotSizes.length;
  const variance = lotSizes.reduce((s, l) => s + Math.pow(l - avg, 2), 0) / lotSizes.length;
  const cv = Math.sqrt(variance) / avg; // coefficient of variation
  return Math.max(0, Math.min(1, 1 - cv));
}

function calculateJournalingScore(trades: Trade[]): number {
  if (trades.length === 0) return 0;
  const journaled = trades.filter(t =>
    t.journal.notes.length > 0 ||
    t.journal.strategy.length > 0 ||
    t.journal.rating > 0
  ).length;
  return journaled / trades.length;
}

// ─── Strength/Weakness Detection ─────────────────────
function detectStrengths(trades: Trade[]): string[] {
  const strengths: string[] = [];
  const winRate = calculateWinRate(trades);
  const pf = calculateProfitFactor(trades);

  if (winRate >= 60) strengths.push(`Win rate above average at ${winRate.toFixed(1)}%`);
  if (pf >= 1.5) strengths.push(`Profit factor of ${pf.toFixed(2)} indicates strong edge`);

  // Session analysis
  const sessions = { london: { wins: 0, total: 0 }, newyork: { wins: 0, total: 0 }, asian: { wins: 0, total: 0 } };
  trades.forEach(t => {
    const s = t.session;
    if (s in sessions) {
      sessions[s as keyof typeof sessions].total++;
      if (t.pnl > 0) sessions[s as keyof typeof sessions].wins++;
    }
  });

  Object.entries(sessions).forEach(([session, data]) => {
    if (data.total >= 5) {
      const wr = (data.wins / data.total) * 100;
      if (wr >= 70) strengths.push(`Strong ${session} session performance (${wr.toFixed(0)}% win rate)`);
    }
  });

  // Symbol analysis
  const symbolMap = new Map<string, { wins: number; total: number }>();
  trades.forEach(t => {
    const d = symbolMap.get(t.symbol) || { wins: 0, total: 0 };
    d.total++;
    if (t.pnl > 0) d.wins++;
    symbolMap.set(t.symbol, d);
  });

  symbolMap.forEach((data, symbol) => {
    if (data.total >= 5 && (data.wins / data.total) >= 0.7) {
      strengths.push(`Good win rate on ${symbol} (${((data.wins / data.total) * 100).toFixed(0)}%)`);
    }
  });

  // Risk management
  const avgLotSize = trades.reduce((s, t) => s + t.lotSize, 0) / trades.length;
  const maxLot = Math.max(...trades.map(t => t.lotSize));
  if (maxLot <= avgLotSize * 2) {
    strengths.push('Consistent position sizing across trades');
  }

  const slUsed = trades.filter(t => t.stopLoss > 0).length;
  if (slUsed / trades.length >= 0.8) {
    strengths.push('Disciplined stop loss placement on most trades');
  }

  return strengths.slice(0, 5);
}

function detectWeaknesses(trades: Trade[]): string[] {
  const weaknesses: string[] = [];
  const winRate = calculateWinRate(trades);
  const avgWin = calculateAvgWin(trades);
  const avgLoss = Math.abs(calculateAvgLoss(trades));

  if (winRate < 50) weaknesses.push(`Below-average win rate at ${winRate.toFixed(1)}%`);
  if (avgLoss > avgWin * 1.5) weaknesses.push(`Holding losers too long (avg loss ${avgLoss.toFixed(0)} vs avg win ${avgWin.toFixed(0)})`);

  // Revenge trading detection
  const revengeTrades = trades.filter(t => t.journal.isRevengeTrade);
  if (revengeTrades.length > 0) {
    weaknesses.push(`Revenge trading detected ${revengeTrades.length} time(s)`);
  }

  // Overtrading detection
  const tradesByDay = new Map<string, number>();
  trades.forEach(t => {
    const day = new Date(t.openTime).toISOString().split('T')[0];
    tradesByDay.set(day, (tradesByDay.get(day) || 0) + 1);
  });
  const maxDayTrades = Math.max(...tradesByDay.values(), 0);
  if (maxDayTrades > 8) weaknesses.push(`Overtrading detected (${maxDayTrades} trades in a single day)`);

  // Poor session performance
  const sessions = { asian: { wins: 0, total: 0, pnl: 0 }, london: { wins: 0, total: 0, pnl: 0 }, newyork: { wins: 0, total: 0, pnl: 0 } };
  trades.forEach(t => {
    const s = t.session;
    if (s in sessions) {
      sessions[s as keyof typeof sessions].total++;
      sessions[s as keyof typeof sessions].pnl += t.pnl;
      if (t.pnl > 0) sessions[s as keyof typeof sessions].wins++;
    }
  });
  Object.entries(sessions).forEach(([session, data]) => {
    if (data.total >= 3 && (data.wins / data.total) < 0.35) {
      weaknesses.push(`Poor performance during ${session} session (${((data.wins / data.total) * 100).toFixed(0)}% win rate)`);
    }
  });

  return weaknesses.slice(0, 5);
}

// ─── Blind Spot Detection ────────────────────────────
function detectBlindSpots(trades: Trade[]): BlindSpot[] {
  const blindSpots: BlindSpot[] = [];

  // Revenge trading pattern
  const sortedTrades = [...trades].sort((a, b) => new Date(a.openTime).getTime() - new Date(b.openTime).getTime());
  let revengeCount = 0;
  for (let i = 1; i < sortedTrades.length; i++) {
    const prevTrade = sortedTrades[i - 1];
    const curTrade = sortedTrades[i];
    if (prevTrade.pnl < 0) {
      const timeDiff = new Date(curTrade.openTime).getTime() - new Date(prevTrade.closeTime).getTime();
      if (timeDiff < 900000) revengeCount++; // Within 15 minutes
    }
  }
  if (revengeCount > 0) {
    const revengeWins = sortedTrades.filter((t, i) => {
      if (i === 0) return false;
      const prev = sortedTrades[i - 1];
      return prev.pnl < 0 && (new Date(t.openTime).getTime() - new Date(prev.closeTime).getTime()) < 900000 && t.pnl > 0;
    }).length;
    const revengeLossRate = revengeCount > 0 ? ((revengeCount - revengeWins) / revengeCount * 100).toFixed(0) : '0';
    blindSpots.push({
      type: 'Revenge Trading Detected',
      description: `You opened ${revengeCount} trade(s) within 15 minutes of closing a losing trade. These revenge trades had a ${revengeLossRate}% loss rate.`,
      severity: 'high' as Severity,
      occurrences: revengeCount,
    });
  }

  // Position sizing inconsistency
  const lotSizes = trades.map(t => t.lotSize);
  const minLot = Math.min(...lotSizes);
  const maxLot = Math.max(...lotSizes);
  if (maxLot > minLot * 4) {
    blindSpots.push({
      type: 'Risk Inconsistency',
      description: `Position sizing varies from ${minLot} to ${maxLot} lots. Standardize your risk per trade.`,
      severity: 'medium' as Severity,
      occurrences: trades.length,
    });
  }

  return blindSpots;
}

// ─── Emotional Pattern Analysis ──────────────────────
function analyzeEmotions(trades: Trade[]): EmotionalPattern[] {
  const emotionMap = new Map<string, { count: number; wins: number; totalPnl: number }>();
  trades.forEach(t => {
    const emotion = t.journal.emotion || 'neutral';
    const d = emotionMap.get(emotion) || { count: 0, wins: 0, totalPnl: 0 };
    d.count++;
    if (t.pnl > 0) d.wins++;
    d.totalPnl += t.pnl;
    emotionMap.set(emotion, d);
  });

  return Array.from(emotionMap.entries())
    .map(([pattern, data]) => ({
      pattern: pattern.charAt(0).toUpperCase() + pattern.slice(1),
      frequency: Math.round((data.count / trades.length) * 100),
      impact: (data.totalPnl > 0 ? 'positive' : data.totalPnl < 0 ? 'negative' : 'neutral') as ImpactType,
    }))
    .sort((a, b) => b.frequency - a.frequency);
}

// ─── Improvement Plan Generation ─────────────────────
function generateImprovementPlan(trades: Trade[], weaknesses: string[], blindSpots: BlindSpot[]): ImprovementAction[] {
  const plan: ImprovementAction[] = [];
  let priority = 1;

  blindSpots.filter(bs => bs.severity === 'high').forEach(bs => {
    plan.push({
      priority: priority++,
      action: `Address: ${bs.type}`,
      category: 'Discipline',
      deadline: 'Immediately',
    });
  });

  if (weaknesses.some(w => w.includes('Revenge'))) {
    plan.push({ priority: priority++, action: 'Implement a 30-min cooldown after any losing trade', category: 'Discipline', deadline: 'Immediately' });
  }

  if (weaknesses.some(w => w.includes('session'))) {
    plan.push({ priority: priority++, action: 'Reduce trading in underperforming sessions', category: 'Session Management', deadline: '2 weeks' });
  }

  plan.push({ priority: priority++, action: 'Journal every trade within 5 minutes of closing', category: 'Journaling', deadline: 'Ongoing' });
  plan.push({ priority: priority++, action: 'Set max daily loss limit at 3% of account', category: 'Risk Management', deadline: 'Immediately' });

  return plan.slice(0, 6);
}

// ─── Main Report Generator ───────────────────────────
/**
 * Generate a comprehensive AI trading report from trade data
 */
export function generateAIReport(
  userId: string,
  trades: Trade[],
  periodStart: Date,
  periodEnd: Date
): AIReport {
  const periodTrades = trades.filter(t => {
    const ct = new Date(t.closeTime);
    return ct >= periodStart && ct <= periodEnd && t.status === 'closed';
  });

  const overallScore = calculateOverallScore(periodTrades);
  const letterGrade = calculateGrade(overallScore);
  const strengths = detectStrengths(periodTrades);
  const weaknesses = detectWeaknesses(periodTrades);
  const blindSpots = detectBlindSpots(periodTrades);
  const emotionalPatterns = analyzeEmotions(periodTrades);
  const improvementPlan = generateImprovementPlan(periodTrades, weaknesses, blindSpots);

  const lotSizes = periodTrades.map(t => t.lotSize);
  const avgLot = lotSizes.length > 0 ? lotSizes.reduce((s, l) => s + l, 0) / lotSizes.length : 0;
  const maxLot = Math.max(...lotSizes, 0);
  const variance = lotSizes.length > 1
    ? lotSizes.reduce((s, l) => s + Math.pow(l - avgLot, 2), 0) / lotSizes.length
    : 0;
  const consistency = avgLot > 0 ? Math.round(Math.max(0, (1 - Math.sqrt(variance) / avgLot)) * 100) : 0;

  return {
    id: `report_${Date.now()}`,
    userId,
    generatedAt: new Date(),
    periodStart,
    periodEnd,
    letterGrade,
    overallScore,
    strengths,
    weaknesses,
    blindSpots,
    emotionalPatterns,
    improvementPlan,
    riskAnalysis: {
      avgRiskPerTrade: Number((avgLot * 100 / 10).toFixed(1)),
      maxRiskTaken: Number((maxLot * 100 / 10).toFixed(1)),
      riskConsistency: consistency,
      recommendation: consistency < 70
        ? 'Standardize position sizing. Your inconsistency is reducing potential returns.'
        : 'Good risk consistency. Maintain your current position sizing discipline.',
    },
  };
}
