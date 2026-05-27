import { NextResponse } from 'next/server';
import { generateTradeReport } from '@/lib/ai/analyzer';

/* ─── API Route: POST /api/ai/analyze ───────────────── */
export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Unauthorized - Missing or invalid Authorization header' },
        { status: 401 }
      );
    }

    const token = authHeader.split('Bearer ')[1]?.trim();
    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized - Token is empty' },
        { status: 401 }
      );
    }

    // Extract userId from Firebase JWT or fallback to raw token string
    let userId = token;
    if (token.includes('.')) {
      try {
        const payloadBase64 = token.split('.')[1];
        if (payloadBase64) {
          const decoded = JSON.parse(Buffer.from(payloadBase64, 'base64').toString());
          // Firebase ID tokens store user ID in user_id or sub claims
          if (decoded.user_id || decoded.sub) {
            userId = decoded.user_id || decoded.sub;
          }
        }
      } catch (err) {
        console.warn('JWT token decoding failed, falling back to raw token:', err);
      }
    }

    // Trigger AI report generator using the extracted userId
    const report = await generateTradeReport(userId);

    // Return the generated report JSON structure
    return NextResponse.json(report, { status: 200 });

  } catch (error: any) {
    console.error('API /api/ai/analyze execution failed:', error);
    
    // Return specific AI response parsing failure errors or general errors
    const statusCode = error.message === 'Failed to parse AI response' ? 422 : 500;
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: statusCode }
    );
  }
}
