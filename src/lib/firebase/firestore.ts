/**
 * Firestore CRUD Service for Trades, Accounts, and Users
 */

import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
  DocumentData,
} from 'firebase/firestore';
import { db } from './config';
import { Trade, BrokerAccount, User, AIReport, ChatMessage } from '../types/trade';
import {
  User as SchemaUser,
  Trade as SchemaTrade,
  AIReport as SchemaAIReport,
} from '../../types/schema';

// ─── Collection References ───────────────────────────
const tradesCol = collection(db, 'trades');
const accountsCol = collection(db, 'accounts');
const usersCol = collection(db, 'users');
const reportsCol = collection(db, 'ai_reports');
const messagesCol = collection(db, 'messages');

// ─── Helper: Convert Firestore timestamps ────────────
function toDate(val: unknown): Date {
  if (val instanceof Timestamp) return val.toDate();
  if (val instanceof Date) return val;
  return new Date(val as string);
}

// ─── Trades ──────────────────────────────────────────
export async function createTrade(trade: Omit<Trade, 'id'>): Promise<string> {
  const docRef = await addDoc(tradesCol, {
    ...trade,
    openTime: Timestamp.fromDate(new Date(trade.openTime)),
    closeTime: Timestamp.fromDate(new Date(trade.closeTime)),
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });
  return docRef.id;
}

export async function getTrades(userId: string, limitCount: number = 50): Promise<Trade[]> {
  const q = query(
    tradesCol,
    where('userId', '==', userId),
    orderBy('closeTime', 'desc'),
    limit(limitCount)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
    openTime: toDate(doc.data().openTime),
    closeTime: toDate(doc.data().closeTime),
    createdAt: toDate(doc.data().createdAt),
    updatedAt: toDate(doc.data().updatedAt),
  } as Trade));
}

export async function updateTrade(tradeId: string, updates: Partial<Trade>): Promise<void> {
  const docRef = doc(db, 'trades', tradeId);
  await updateDoc(docRef, { ...updates, updatedAt: Timestamp.now() });
}

export async function deleteTrade(tradeId: string): Promise<void> {
  await deleteDoc(doc(db, 'trades', tradeId));
}

export async function getTradesBySymbol(userId: string, symbol: string): Promise<Trade[]> {
  const q = query(
    tradesCol,
    where('userId', '==', userId),
    where('symbol', '==', symbol),
    orderBy('closeTime', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Trade));
}

// ─── Broker Accounts ─────────────────────────────────
export async function createAccount(account: Omit<BrokerAccount, 'id'>): Promise<string> {
  const docRef = await addDoc(accountsCol, {
    ...account,
    createdAt: Timestamp.now(),
    lastSyncAt: Timestamp.now(),
  });
  return docRef.id;
}

export async function getAccounts(userId: string): Promise<BrokerAccount[]> {
  const q = query(accountsCol, where('userId', '==', userId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
    createdAt: toDate(doc.data().createdAt),
    lastSyncAt: toDate(doc.data().lastSyncAt),
  } as BrokerAccount));
}

export async function updateAccount(accountId: string, updates: Partial<BrokerAccount>): Promise<void> {
  const docRef = doc(db, 'accounts', accountId);
  await updateDoc(docRef, { ...updates, lastSyncAt: Timestamp.now() });
}

export async function deleteAccount(accountId: string): Promise<void> {
  await deleteDoc(doc(db, 'accounts', accountId));
}

// ─── User Profile ────────────────────────────────────
export async function createUserProfile(user: User): Promise<void> {
  await setDoc(doc(db, 'users', user.uid), {
    ...user,
    createdAt: Timestamp.now(),
  });
}

export async function getUserProfile(uid: string): Promise<User | null> {
  const docSnap = await getDoc(doc(db, 'users', uid));
  if (!docSnap.exists()) return null;
  return { uid: docSnap.id, ...docSnap.data() } as User;
}

export async function updateUserProfile(uid: string, updates: Partial<User>): Promise<void> {
  await updateDoc(doc(db, 'users', uid), updates);
}

// ─── AI Reports ──────────────────────────────────────
export async function saveAIReport(report: AIReport): Promise<string> {
  const docRef = await addDoc(reportsCol, {
    ...report,
    generatedAt: Timestamp.now(),
    periodStart: Timestamp.fromDate(new Date(report.periodStart)),
    periodEnd: Timestamp.fromDate(new Date(report.periodEnd)),
  });
  return docRef.id;
}

export async function getAIReports(userId: string, limitCount: number = 10): Promise<AIReport[]> {
  const q = query(
    reportsCol,
    where('userId', '==', userId),
    orderBy('generatedAt', 'desc'),
    limit(limitCount)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
    generatedAt: toDate(doc.data().generatedAt),
    periodStart: toDate(doc.data().periodStart),
    periodEnd: toDate(doc.data().periodEnd),
  } as AIReport));
}

// ─── Chat Messages ───────────────────────────────────
export async function sendMessage(message: Omit<ChatMessage, 'id'>): Promise<string> {
  const docRef = await addDoc(messagesCol, {
    ...message,
    createdAt: Timestamp.now(),
  });
  return docRef.id;
}

export async function getMessages(channel: string, limitCount: number = 50): Promise<ChatMessage[]> {
  const q = query(
    messagesCol,
    where('channel', '==', channel),
    orderBy('createdAt', 'desc'),
    limit(limitCount)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs
    .map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: toDate(doc.data().createdAt),
    } as ChatMessage))
    .reverse();
}

// ─── Schema-Typed Helpers (Prompt 9) ───────────────────
export async function getUser(uid: string): Promise<SchemaUser | null> {
  const docRef = doc(db, 'users', uid);
  const docSnap = await getDoc(docRef);
  if (!docSnap.exists()) return null;
  return { uid: docSnap.id, ...docSnap.data() } as SchemaUser;
}

export async function getTradesByUser(uid: string, limitCount: number = 50): Promise<SchemaTrade[]> {
  const q = query(
    collection(db, 'trades'),
    where('userId', '==', uid),
    orderBy('closeTime', 'desc'),
    limit(limitCount)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  } as SchemaTrade));
}

export async function saveTradeJournal(
  tradeId: string,
  journalData: Partial<SchemaTrade['journal']>
): Promise<void> {
  const docRef = doc(db, 'trades', tradeId);
  const updates: Record<string, any> = {};
  Object.keys(journalData).forEach((key) => {
    updates[`journal.${key}`] = journalData[key as keyof SchemaTrade['journal']];
  });
  await updateDoc(docRef, updates);
}

export async function getLatestAIReport(uid: string): Promise<SchemaAIReport | null> {
  const q = query(
    collection(db, 'ai_reports'),
    where('userId', '==', uid),
    orderBy('generatedAt', 'desc'),
    limit(1)
  );
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  const firstDoc = snapshot.docs[0];
  return {
    id: firstDoc.id,
    ...firstDoc.data()
  } as SchemaAIReport;
}
