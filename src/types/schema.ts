import { Timestamp } from 'firebase/firestore';

/* ─── User Profile Schema ───────────────────────────── */
export interface User {
  uid: string;
  email: string;
  displayName: string;
  plan: 'free' | 'pro' | 'elite';
  settings: {
    currency: string;
    riskPerTrade: number;
  };
  stats: {
    winRate: number;
    profitFactor: number;
    letterGrade: string;
  };
  createdAt?: Timestamp;
}

/* ─── Broker Account Schema ─────────────────────────── */
export interface BrokerAccount {
  id: string;
  userId: string;
  brokerName: string;
  accountNumber: string;
  platform: 'MT4' | 'MT5';
  encryptedPassword?: string;
  balance: number;
  syncStatus: string;
  createdAt?: Timestamp;
}

/* ─── Trade Journal Nested Schema ───────────────────── */
export interface TradeJournal {
  notes: string;
  emotion: string;
  screenshots: string[];
  isRevengeTrade: boolean;
  strategy: string;
}

/* ─── Trade Schema ──────────────────────────────────── */
export interface Trade {
  id: string;
  userId: string;
  accountId: string;
  ticket: number;
  symbol: string;
  type: 'buy' | 'sell';
  lotSize: number;
  openPrice: number;
  closePrice: number;
  netPnl: number;
  status: 'open' | 'closed';
  openTime: Timestamp;
  closeTime: Timestamp;
  createdAt: Timestamp;
  journal: TradeJournal;
}

/* ─── AI Behavioral Report Schema ───────────────────── */
export interface BlindSpot {
  type: string;
  description: string;
  severity: string;
}

export interface AIReport {
  id: string;
  userId: string;
  letterGrade: string;
  overallScore: number;
  strengths: string[];
  weaknesses: string[];
  blindSpots: BlindSpot[];
  generatedAt: Timestamp;
}
