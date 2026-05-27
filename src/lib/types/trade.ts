export type AssetType = 'forex' | 'crypto' | 'commodity' | 'index' | 'stock';
export type TradeType = 'buy' | 'sell';
export type TradeStatus = 'open' | 'closed' | 'pending';
export type EmotionType = 'calm' | 'anxious' | 'confident' | 'fearful' | 'greedy' | 'neutral';
export type SessionType = 'asian' | 'london' | 'newyork' | 'overlap';
export type TradeSource = 'mt4_sync' | 'mt5_sync' | 'manual';
export type PlatformType = 'MT4' | 'MT5' | 'manual';
export type PlanType = 'free' | 'pro' | 'elite';
export type SyncStatus = 'active' | 'paused' | 'error';
export type Severity = 'low' | 'medium' | 'high';
export type ImpactType = 'positive' | 'negative' | 'neutral';
export type BacktestTimeframe = '1m' | '5m' | '15m' | '30m' | '1h' | '4h' | '1d' | '1w';
export type LeaderboardPeriod = 'daily' | 'weekly' | 'monthly';
export type ChannelType = 'general' | 'traders_lounge' | 'signals' | 'dm';

export interface TradeJournal {
  notes: string;
  strategy: string;
  setupType: string;
  emotion: EmotionType;
  rating: number;
  screenshots: string[];
  preTradeChecklist: { item: string; checked: boolean }[];
  tags: string[];
  isRevengeTrade: boolean;
}

export interface Trade {
  id: string;
  userId: string;
  accountId: string;
  ticket: number;
  symbol: string;
  assetType: AssetType;
  type: TradeType;
  lotSize: number;
  openPrice: number;
  closePrice: number;
  stopLoss: number;
  takeProfit: number;
  openTime: Date;
  closeTime: Date;
  commission: number;
  swap: number;
  pnl: number;
  pnlPips: number;
  duration: number;
  status: TradeStatus;
  journal: TradeJournal;
  session: SessionType;
  source: TradeSource;
  createdAt: Date;
  updatedAt: Date;
}

export interface BrokerAccount {
  id: string;
  userId: string;
  brokerName: string;
  accountNumber: string;
  platform: PlatformType;
  serverAddress: string;
  encryptedPassword: string;
  balance: number;
  equity: number;
  currency: string;
  leverage: string;
  isConnected: boolean;
  lastSyncAt: Date;
  syncStatus: SyncStatus;
  createdAt: Date;
}

export interface UserSettings {
  timezone: string;
  currency: string;
  riskPerTrade: number;
  defaultChecklist: string[];
}

export interface UserStats {
  totalTrades: number;
  winRate: number;
  profitFactor: number;
  totalPnl: number;
  letterGrade: string;
  lastGradeDate: Date;
}

export interface UserSocial {
  friendIds: string[];
  isPublicProfile: boolean;
  bio: string;
}

export interface User {
  uid: string;
  email: string;
  displayName: string;
  avatarUrl: string;
  plan: PlanType;
  planExpiresAt: Date;
  createdAt: Date;
  settings: UserSettings;
  stats: UserStats;
  social: UserSocial;
}

export interface BacktestTrade {
  id: string;
  type: TradeType;
  entryPrice: number;
  exitPrice: number;
  lotSize: number;
  stopLoss: number;
  takeProfit: number;
  entryTime: Date;
  exitTime: Date;
  pnl: number;
  pnlPips: number;
}

export interface BacktestResults {
  totalTrades: number;
  wins: number;
  losses: number;
  winRate: number;
  profitFactor: number;
  expectancy: number;
  maxDrawdown: number;
  maxDrawdownPercent: number;
  sharpeRatio: number;
  netPnl: number;
  avgWin: number;
  avgLoss: number;
  avgRiskReward: number;
  longestWinStreak: number;
  longestLoseStreak: number;
  finalBalance: number;
}

export interface Backtest {
  id: string;
  userId: string;
  symbol: string;
  timeframe: BacktestTimeframe;
  startDate: Date;
  endDate: Date;
  strategyName: string;
  initialBalance: number;
  trades: BacktestTrade[];
  results: BacktestResults;
  status: 'running' | 'completed' | 'cancelled';
  createdAt: Date;
}

export interface BlindSpot {
  type: string;
  description: string;
  severity: Severity;
  occurrences: number;
}

export interface EmotionalPattern {
  pattern: string;
  frequency: number;
  impact: ImpactType;
}

export interface ImprovementAction {
  priority: number;
  action: string;
  category: string;
  deadline: string;
}

export interface RiskAnalysis {
  avgRiskPerTrade: number;
  maxRiskTaken: number;
  riskConsistency: number;
  recommendation: string;
}

export interface AIReport {
  id: string;
  userId: string;
  generatedAt: Date;
  periodStart: Date;
  periodEnd: Date;
  letterGrade: string;
  overallScore: number;
  strengths: string[];
  weaknesses: string[];
  blindSpots: BlindSpot[];
  emotionalPatterns: EmotionalPattern[];
  improvementPlan: ImprovementAction[];
  riskAnalysis: RiskAnalysis;
}

export interface ChatMessage {
  id: string;
  userId: string;
  displayName: string;
  avatarUrl: string;
  content: string;
  channel: ChannelType;
  dmRecipientId?: string;
  attachments: string[];
  sharedTradeId?: string;
  reactions: { emoji: string; userIds: string[] }[];
  createdAt: Date;
}

export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  avatarUrl: string;
  period: LeaderboardPeriod;
  pnl: number;
  pnlPercent: number;
  winRate: number;
  totalTrades: number;
  rank: number;
  date: string;
}

export interface CandleData {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}
