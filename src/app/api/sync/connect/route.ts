import { NextResponse } from 'next/server';
import { doc, setDoc, updateDoc, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { simulateConnection, generateMockTrades } from '@/lib/mt4/connector';

/* ─── API Route: POST /api/sync/connect ─────────────── */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { userId, accountId, server, password } = body;

    // Validate inputs
    if (!userId || !accountId || !server || !password) {
      return NextResponse.json(
        { error: 'Missing credentials payload (userId, accountId, server, password)' },
        { status: 400 }
      );
    }

    // Step 1: Simulate connection network delay
    const connectionResult = await simulateConnection(server, accountId, password);
    if (!connectionResult.success) {
      return NextResponse.json(
        { error: connectionResult.message || 'Broker connection failed.' },
        { status: 422 }
      );
    }

    // Step 2: Generate 10 mock trades matching the Trade schema
    const mockTrades = generateMockTrades(userId, accountId, 10);

    // Step 3: Loop and save generated trades to Firestore
    for (const trade of mockTrades) {
      const tradeDocRef = doc(db, 'trades', trade.id);
      await setDoc(tradeDocRef, trade);
    }

    // Step 4: Update the BrokerAccount status in Firestore
    const accountDocRef = doc(db, 'accounts', accountId);
    await updateDoc(accountDocRef, {
      syncStatus: 'active',
      lastSyncAt: Timestamp.now(),
    });

    // Return success response
    return NextResponse.json(
      {
        success: true,
        message: 'Trades imported and broker connected successfully.',
        tradesImported: mockTrades.length,
      },
      { status: 200 }
    );

  } catch (error: any) {
    console.error('API /api/sync/connect execution failed:', error);
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
