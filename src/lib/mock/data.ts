import { Trade, BrokerAccount, User, AIReport, ChatMessage, LeaderboardEntry } from '../types/trade';

// ─── Mock User ───────────────────────────────────────
export const mockUser: User = {
  uid: 'user_001',
  email: 'trader@tradefxbook.com',
  displayName: 'Alex Morgan',
  avatarUrl: '',
  plan: 'pro',
  planExpiresAt: new Date('2026-12-31'),
  createdAt: new Date('2025-01-15'),
  settings: {
    timezone: 'UTC',
    currency: 'USD',
    riskPerTrade: 2,
    defaultChecklist: [
      'Checked trend direction',
      'Set stop loss',
      'Risk within 2%',
      'Followed trading plan',
      'Logged emotional state',
    ],
  },
  stats: {
    totalTrades: 342,
    winRate: 67.3,
    profitFactor: 2.14,
    totalPnl: 12458.32,
    letterGrade: 'B+',
    lastGradeDate: new Date('2026-05-20'),
  },
  social: {
    friendIds: ['user_002', 'user_003'],
    isPublicProfile: true,
    bio: 'Full-time forex trader | 3 years experience',
  },
};

// ─── Mock Broker Accounts ────────────────────────────
export const mockAccounts: BrokerAccount[] = [
  {
    id: 'acc_001',
    userId: 'user_001',
    brokerName: 'IC Markets',
    accountNumber: '12345678',
    platform: 'MT5',
    serverAddress: 'ICMarkets-Demo01',
    encryptedPassword: '***encrypted***',
    balance: 25430.50,
    equity: 25892.10,
    currency: 'USD',
    leverage: '1:500',
    isConnected: true,
    lastSyncAt: new Date(Date.now() - 120000),
    syncStatus: 'active',
    createdAt: new Date('2025-06-01'),
  },
  {
    id: 'acc_002',
    userId: 'user_001',
    brokerName: 'FTMO',
    accountNumber: '87654321',
    platform: 'MT4',
    serverAddress: 'FTMO-Server3',
    encryptedPassword: '***encrypted***',
    balance: 100000.00,
    equity: 101250.00,
    currency: 'USD',
    leverage: '1:100',
    isConnected: true,
    lastSyncAt: new Date(Date.now() - 300000),
    syncStatus: 'active',
    createdAt: new Date('2025-08-15'),
  },
];

// ─── Mock Trades ─────────────────────────────────────
const now = new Date();
const day = (d: number) => new Date(now.getTime() - d * 86400000);
const hour = (h: number) => new Date(now.getTime() - h * 3600000);

export const mockTrades: Trade[] = [
  {
    id: 't_001', userId: 'user_001', accountId: 'acc_001', ticket: 100001,
    symbol: 'EURUSD', assetType: 'forex', type: 'buy', lotSize: 0.50,
    openPrice: 1.08450, closePrice: 1.08920, stopLoss: 1.08200, takeProfit: 1.09000,
    openTime: hour(4), closeTime: hour(1), commission: -3.50, swap: -0.20,
    pnl: 231.50, pnlPips: 47.0, duration: 10800, status: 'closed',
    journal: { notes: 'Clean breakout above resistance on H4. Entered on retest.', strategy: 'Breakout', setupType: 'Resistance Break', emotion: 'confident', rating: 5, screenshots: [], preTradeChecklist: [{ item: 'Checked trend direction', checked: true }, { item: 'Set stop loss', checked: true }, { item: 'Risk within 2%', checked: true }], tags: ['trend', 'breakout'], isRevengeTrade: false },
    session: 'london', source: 'mt5_sync', createdAt: hour(4), updatedAt: hour(1),
  },
  {
    id: 't_002', userId: 'user_001', accountId: 'acc_001', ticket: 100002,
    symbol: 'GBPJPY', assetType: 'forex', type: 'sell', lotSize: 0.30,
    openPrice: 193.850, closePrice: 193.420, stopLoss: 194.100, takeProfit: 193.200,
    openTime: hour(8), closeTime: hour(5), commission: -4.20, swap: 0.50,
    pnl: 125.80, pnlPips: 43.0, duration: 10800, status: 'closed',
    journal: { notes: 'Double top pattern on H1. Sold on second rejection.', strategy: 'Pattern', setupType: 'Double Top', emotion: 'calm', rating: 4, screenshots: [], preTradeChecklist: [{ item: 'Checked trend direction', checked: true }, { item: 'Set stop loss', checked: true }], tags: ['pattern', 'reversal'], isRevengeTrade: false },
    session: 'london', source: 'mt5_sync', createdAt: hour(8), updatedAt: hour(5),
  },
  {
    id: 't_003', userId: 'user_001', accountId: 'acc_001', ticket: 100003,
    symbol: 'XAUUSD', assetType: 'commodity', type: 'buy', lotSize: 0.10,
    openPrice: 2348.50, closePrice: 2332.10, stopLoss: 2340.00, takeProfit: 2370.00,
    openTime: day(1), closeTime: hour(18), commission: -5.00, swap: -1.20,
    pnl: -170.20, pnlPips: -16.4, duration: 21600, status: 'closed',
    journal: { notes: 'Entered long on support bounce but NFP killed it.', strategy: 'Support/Resistance', setupType: 'Support Bounce', emotion: 'anxious', rating: 2, screenshots: [], preTradeChecklist: [{ item: 'Checked trend direction', checked: true }, { item: 'Set stop loss', checked: true }], tags: ['gold', 'news'], isRevengeTrade: false },
    session: 'newyork', source: 'mt5_sync', createdAt: day(1), updatedAt: hour(18),
  },
  {
    id: 't_004', userId: 'user_001', accountId: 'acc_002', ticket: 200001,
    symbol: 'BTCUSD', assetType: 'crypto', type: 'buy', lotSize: 0.05,
    openPrice: 67850.00, closePrice: 68420.00, stopLoss: 67500.00, takeProfit: 69000.00,
    openTime: day(2), closeTime: day(1), commission: -8.50, swap: -3.40,
    pnl: 273.50, pnlPips: 570.0, duration: 86400, status: 'closed',
    journal: { notes: 'BTC broke above 68k resistance. Rode the momentum.', strategy: 'Trend Following', setupType: 'Breakout', emotion: 'confident', rating: 4, screenshots: [], preTradeChecklist: [], tags: ['crypto', 'momentum'], isRevengeTrade: false },
    session: 'asian', source: 'mt4_sync', createdAt: day(2), updatedAt: day(1),
  },
  {
    id: 't_005', userId: 'user_001', accountId: 'acc_001', ticket: 100004,
    symbol: 'NAS100', assetType: 'index', type: 'buy', lotSize: 0.20,
    openPrice: 18920.50, closePrice: 19085.30, stopLoss: 18850.00, takeProfit: 19150.00,
    openTime: day(3), closeTime: day(2), commission: -6.00, swap: -2.10,
    pnl: 321.96, pnlPips: 164.8, duration: 43200, status: 'closed',
    journal: { notes: 'Gap up on tech earnings. Held through the session.', strategy: 'Gap Trading', setupType: 'Gap Fill', emotion: 'calm', rating: 5, screenshots: [], preTradeChecklist: [{ item: 'Followed trading plan', checked: true }], tags: ['indices', 'earnings'], isRevengeTrade: false },
    session: 'newyork', source: 'mt5_sync', createdAt: day(3), updatedAt: day(2),
  },
  {
    id: 't_006', userId: 'user_001', accountId: 'acc_001', ticket: 100005,
    symbol: 'EURUSD', assetType: 'forex', type: 'sell', lotSize: 0.40,
    openPrice: 1.08900, closePrice: 1.09150, stopLoss: 1.09200, takeProfit: 1.08500,
    openTime: day(3), closeTime: day(3), commission: -2.80, swap: 0,
    pnl: -102.80, pnlPips: -25.0, duration: 7200, status: 'closed',
    journal: { notes: 'Counter-trend trade. Should have waited for confirmation.', strategy: 'Scalp', setupType: 'Counter Trend', emotion: 'greedy', rating: 1, screenshots: [], preTradeChecklist: [], tags: ['scalp'], isRevengeTrade: true },
    session: 'london', source: 'mt5_sync', createdAt: day(3), updatedAt: day(3),
  },
  {
    id: 't_007', userId: 'user_001', accountId: 'acc_001', ticket: 100006,
    symbol: 'GBPUSD', assetType: 'forex', type: 'buy', lotSize: 0.50,
    openPrice: 1.27150, closePrice: 1.27480, stopLoss: 1.26900, takeProfit: 1.27600,
    openTime: day(4), closeTime: day(4), commission: -3.50, swap: 0,
    pnl: 161.50, pnlPips: 33.0, duration: 14400, status: 'closed',
    journal: { notes: 'Trendline bounce on H4. Entry at 61.8% fib.', strategy: 'Fibonacci', setupType: 'Fib Retracement', emotion: 'calm', rating: 4, screenshots: [], preTradeChecklist: [{ item: 'Checked trend direction', checked: true }], tags: ['fib', 'trend'], isRevengeTrade: false },
    session: 'london', source: 'mt5_sync', createdAt: day(4), updatedAt: day(4),
  },
  {
    id: 't_008', userId: 'user_001', accountId: 'acc_002', ticket: 200002,
    symbol: 'XAGUSD', assetType: 'commodity', type: 'sell', lotSize: 0.20,
    openPrice: 29.85, closePrice: 29.42, stopLoss: 30.10, takeProfit: 29.20,
    openTime: day(5), closeTime: day(4), commission: -4.00, swap: -0.80,
    pnl: 81.20, pnlPips: 43.0, duration: 28800, status: 'closed',
    journal: { notes: 'Silver rejected from weekly resistance. Clean short.', strategy: 'Support/Resistance', setupType: 'Resistance Rejection', emotion: 'confident', rating: 4, screenshots: [], preTradeChecklist: [], tags: ['silver', 'weekly'], isRevengeTrade: false },
    session: 'newyork', source: 'mt4_sync', createdAt: day(5), updatedAt: day(4),
  },
  {
    id: 't_009', userId: 'user_001', accountId: 'acc_001', ticket: 100007,
    symbol: 'USDJPY', assetType: 'forex', type: 'buy', lotSize: 0.30,
    openPrice: 157.250, closePrice: 156.890, stopLoss: 156.900, takeProfit: 157.800,
    openTime: day(5), closeTime: day(5), commission: -2.10, swap: 0.80,
    pnl: -106.90, pnlPips: -36.0, duration: 5400, status: 'closed',
    journal: { notes: 'Tried to catch BOJ intervention reversal. Bad idea.', strategy: 'Scalp', setupType: 'News Trade', emotion: 'fearful', rating: 1, screenshots: [], preTradeChecklist: [], tags: ['yen', 'boj'], isRevengeTrade: false },
    session: 'asian', source: 'mt5_sync', createdAt: day(5), updatedAt: day(5),
  },
  {
    id: 't_010', userId: 'user_001', accountId: 'acc_001', ticket: 100008,
    symbol: 'EURUSD', assetType: 'forex', type: 'buy', lotSize: 0.60,
    openPrice: 1.08200, closePrice: 1.08650, stopLoss: 1.07950, takeProfit: 1.08700,
    openTime: day(6), closeTime: day(6), commission: -4.20, swap: -0.30,
    pnl: 265.50, pnlPips: 45.0, duration: 18000, status: 'closed',
    journal: { notes: 'Strong bullish engulfing on H4. Perfect entry.', strategy: 'Pattern', setupType: 'Engulfing Candle', emotion: 'calm', rating: 5, screenshots: [], preTradeChecklist: [{ item: 'Checked trend direction', checked: true }, { item: 'Set stop loss', checked: true }, { item: 'Risk within 2%', checked: true }], tags: ['pattern', 'candle'], isRevengeTrade: false },
    session: 'london', source: 'mt5_sync', createdAt: day(6), updatedAt: day(6),
  },
  {
    id: 't_011', userId: 'user_001', accountId: 'acc_001', ticket: 100009,
    symbol: 'NAS100', assetType: 'index', type: 'sell', lotSize: 0.10,
    openPrice: 19100.00, closePrice: 19250.00, stopLoss: 19200.00, takeProfit: 18900.00,
    openTime: day(7), closeTime: day(7), commission: -3.00, swap: 0,
    pnl: -153.00, pnlPips: -150.0, duration: 3600, status: 'closed',
    journal: { notes: 'Tried to short the rally. Stopped out quickly.', strategy: 'Scalp', setupType: 'Counter Trend', emotion: 'anxious', rating: 1, screenshots: [], preTradeChecklist: [], tags: ['indices'], isRevengeTrade: true },
    session: 'newyork', source: 'mt5_sync', createdAt: day(7), updatedAt: day(7),
  },
  {
    id: 't_012', userId: 'user_001', accountId: 'acc_001', ticket: 100010,
    symbol: 'XAUUSD', assetType: 'commodity', type: 'buy', lotSize: 0.15,
    openPrice: 2325.00, closePrice: 2358.50, stopLoss: 2315.00, takeProfit: 2360.00,
    openTime: day(8), closeTime: day(7), commission: -7.50, swap: -1.80,
    pnl: 493.20, pnlPips: 33.5, duration: 54000, status: 'closed',
    journal: { notes: 'Gold breaking out of triangle on daily. Strong momentum.', strategy: 'Breakout', setupType: 'Triangle Break', emotion: 'confident', rating: 5, screenshots: [], preTradeChecklist: [{ item: 'Checked trend direction', checked: true }, { item: 'Set stop loss', checked: true }], tags: ['gold', 'breakout'], isRevengeTrade: false },
    session: 'london', source: 'mt5_sync', createdAt: day(8), updatedAt: day(7),
  },
];

// ─── Mock AI Report ──────────────────────────────────
export const mockAIReport: AIReport = {
  id: 'report_001',
  userId: 'user_001',
  generatedAt: new Date(),
  periodStart: day(30),
  periodEnd: new Date(),
  letterGrade: 'B+',
  overallScore: 74,
  strengths: [
    'Consistent risk management (1.5-2% per trade)',
    'Strong performance during London session',
    'Good win rate on EURUSD (73%)',
    'Disciplined stop loss placement',
  ],
  weaknesses: [
    'Overtrading during news events',
    'Poor performance on crypto pairs',
    'Revenge trading after losses (detected 4 times)',
    'Holding losers too long (avg -45 pips vs +28 pips winners)',
  ],
  blindSpots: [
    { type: 'revenge_trading', description: 'You opened 4 trades within 15 minutes of closing a losing trade. These revenge trades had a 75% loss rate.', severity: 'high', occurrences: 4 },
    { type: 'session_imbalance', description: 'You lose 68% of trades during Asian session but continue trading it. Consider focusing on London/NY.', severity: 'medium', occurrences: 12 },
    { type: 'risk_inconsistency', description: 'Your position sizing varies from 0.5% to 4.2% of account. Standardize to 1-2%.', severity: 'medium', occurrences: 8 },
  ],
  emotionalPatterns: [
    { pattern: 'Calm', frequency: 40, impact: 'positive' },
    { pattern: 'Confident', frequency: 25, impact: 'positive' },
    { pattern: 'Anxious', frequency: 20, impact: 'negative' },
    { pattern: 'Fearful', frequency: 10, impact: 'negative' },
    { pattern: 'Greedy', frequency: 5, impact: 'negative' },
  ],
  improvementPlan: [
    { priority: 1, action: 'Implement a 30-min cooldown after any losing trade', category: 'Discipline', deadline: 'Immediately' },
    { priority: 2, action: 'Stop trading Asian session for 2 weeks', category: 'Session Management', deadline: '2 weeks' },
    { priority: 3, action: 'Reduce crypto position sizes by 50%', category: 'Risk Management', deadline: '1 week' },
    { priority: 4, action: 'Set max daily loss limit at 3%', category: 'Risk Management', deadline: 'Immediately' },
    { priority: 5, action: 'Journal every trade within 5 minutes of closing', category: 'Journaling', deadline: 'Ongoing' },
  ],
  riskAnalysis: {
    avgRiskPerTrade: 1.8,
    maxRiskTaken: 4.2,
    riskConsistency: 62,
    recommendation: 'Standardize position sizing to 1.5% of account per trade. Your inconsistency is costing you 12% of potential profits.',
  },
};

// ─── Mock Chat Messages ──────────────────────────────
export const mockMessages: ChatMessage[] = [
  { id: 'msg_001', userId: 'user_101', displayName: 'AlphaTrader', avatarUrl: '', content: 'Just caught a perfect breakout on EURUSD during London open! +85 pips 🚀', channel: 'general', attachments: [], reactions: [{ emoji: '🔥', userIds: ['user_102', 'user_103'] }, { emoji: '👍', userIds: ['user_001'] }], createdAt: hour(1) },
  { id: 'msg_002', userId: 'user_102', displayName: 'FXMaster', avatarUrl: '', content: 'XAUUSD looking bullish above 2350. Watching for a pullback to 2340 support.', channel: 'general', attachments: [], reactions: [{ emoji: '👀', userIds: ['user_001'] }], createdAt: hour(2) },
  { id: 'msg_003', userId: 'user_103', displayName: 'CryptoQueen', avatarUrl: '', content: 'BTC holding strong at 68k. Next resistance at 72k. Anyone else watching this?', channel: 'general', attachments: [], reactions: [{ emoji: '💯', userIds: ['user_101'] }], createdAt: hour(3) },
  { id: 'msg_004', userId: 'user_104', displayName: 'NAS100Pro', avatarUrl: '', content: 'NAS100 gap fill complete. Going long with 50 pip SL. Risk 1.5% of account.', channel: 'general', attachments: [], reactions: [], createdAt: hour(4) },
  { id: 'msg_005', userId: 'user_105', displayName: 'SwingKing', avatarUrl: '', content: 'Weekly analysis posted in Trade Ideas. GBPJPY looking like a great short setup.', channel: 'general', attachments: [], reactions: [{ emoji: '📊', userIds: ['user_001', 'user_102'] }], createdAt: hour(5) },
];

// ─── Mock Leaderboard ────────────────────────────────
export const mockLeaderboard: LeaderboardEntry[] = [
  { userId: 'user_201', displayName: 'ProTrader_X', avatarUrl: '', period: 'weekly', pnl: 4280, pnlPercent: 12.3, winRate: 89, totalTrades: 24, rank: 1, date: '2026-W21' },
  { userId: 'user_202', displayName: 'FXElite', avatarUrl: '', period: 'weekly', pnl: 3150, pnlPercent: 8.7, winRate: 82, totalTrades: 31, rank: 2, date: '2026-W21' },
  { userId: 'user_203', displayName: 'AlphaWolf', avatarUrl: '', period: 'weekly', pnl: 2890, pnlPercent: 7.2, winRate: 76, totalTrades: 18, rank: 3, date: '2026-W21' },
  { userId: 'user_204', displayName: 'GoldHunter', avatarUrl: '', period: 'weekly', pnl: 2340, pnlPercent: 6.1, winRate: 71, totalTrades: 22, rank: 4, date: '2026-W21' },
  { userId: 'user_205', displayName: 'ScalpMaster', avatarUrl: '', period: 'weekly', pnl: 1920, pnlPercent: 5.4, winRate: 68, totalTrades: 45, rank: 5, date: '2026-W21' },
  { userId: 'user_001', displayName: 'Alex Morgan', avatarUrl: '', period: 'weekly', pnl: 1580, pnlPercent: 4.2, winRate: 67, totalTrades: 12, rank: 6, date: '2026-W21' },
  { userId: 'user_206', displayName: 'TrendRider', avatarUrl: '', period: 'weekly', pnl: 1250, pnlPercent: 3.8, winRate: 65, totalTrades: 16, rank: 7, date: '2026-W21' },
  { userId: 'user_207', displayName: 'ForexNinja', avatarUrl: '', period: 'weekly', pnl: 980, pnlPercent: 2.9, winRate: 62, totalTrades: 28, rank: 8, date: '2026-W21' },
  { userId: 'user_208', displayName: 'PipCollector', avatarUrl: '', period: 'weekly', pnl: 750, pnlPercent: 2.1, winRate: 58, totalTrades: 35, rank: 9, date: '2026-W21' },
  { userId: 'user_209', displayName: 'SmartMoney', avatarUrl: '', period: 'weekly', pnl: 620, pnlPercent: 1.7, winRate: 55, totalTrades: 19, rank: 10, date: '2026-W21' },
];

// ─── Generate Mock Candle Data ───────────────────────
type CandleDataMock = { time: number; open: number; high: number; low: number; close: number; volume: number };
export function generateMockCandles(symbol: string, count: number = 200): CandleDataMock[] {
  const candles: CandleDataMock[] = [];
  let basePrice = symbol.includes('EUR') ? 1.0850 : symbol.includes('GBP') ? 1.2700 : symbol.includes('XAU') ? 2340 : symbol.includes('BTC') ? 68000 : 19000;
  const volatility = symbol.includes('BTC') ? 200 : symbol.includes('XAU') ? 5 : symbol.includes('NAS') ? 30 : 0.0015;
  const startTime = Math.floor(Date.now() / 1000) - count * 3600;

  for (let i = 0; i < count; i++) {
    const open = basePrice + (Math.random() - 0.48) * volatility;
    const close = open + (Math.random() - 0.48) * volatility;
    const high = Math.max(open, close) + Math.random() * volatility * 0.5;
    const low = Math.min(open, close) - Math.random() * volatility * 0.5;
    const volume = Math.floor(Math.random() * 10000) + 1000;

    candles.push({ time: startTime + i * 3600, open, high, low, close, volume });
    basePrice = close;
  }
  return candles;
}

// ─── Daily P&L for Calendar Heatmap ──────────────────
export function generateDailyPnL(): Record<string, number> {
  const pnl: Record<string, number> = {};
  const today = new Date();
  for (let i = 0; i < 60; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    if (date.getDay() === 0 || date.getDay() === 6) continue;
    const key = date.toISOString().split('T')[0];
    pnl[key] = (Math.random() - 0.4) * 800;
  }
  return pnl;
}

// ─── Equity Curve Data Points ────────────────────────
export function generateEquityCurve(): { date: string; equity: number }[] {
  const points: { date: string; equity: number }[] = [];
  let equity = 10000;
  const today = new Date();
  for (let i = 180; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    if (date.getDay() === 0 || date.getDay() === 6) continue;
    equity += (Math.random() - 0.42) * 150;
    equity = Math.max(equity, 5000);
    points.push({ date: date.toISOString().split('T')[0], equity: Math.round(equity * 100) / 100 });
  }
  return points;
}
