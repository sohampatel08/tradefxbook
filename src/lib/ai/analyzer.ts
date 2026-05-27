/* ═══════════════════════════════════════════════════
   analyzer.ts — Gemini AI Analysis Execution
   ═══════════════════════════════════════════════════ */

import { GoogleGenerativeAI } from '@google/generative-ai';
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { db } from '../firebase/config';
import { getTradesByUser } from '../firebase/firestore';
import { TRADE_ANALYZER_SYSTEM_PROMPT } from './prompts';
import { AIReport } from '../../types/schema';

/* ─── Helper: Format & Clean Gemini JSON String ─────── */
function sanitizeJsonString(rawText: string): string {
  let cleaned = rawText.trim();
  
  // Strip opening markdown blocks
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.substring(7);
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.substring(3);
  }
  
  // Strip closing markdown blocks
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.substring(0, cleaned.length - 3);
  }
  
  return cleaned.trim();
}

/* ─── Core Function: Analyze & Generate Report ─────── */
export async function generateTradeReport(uid: string): Promise<AIReport> {
  // Step 1: Fetch user trades from the last 30 days
  const rawTrades = await getTradesByUser(uid, 50);
  
  if (!rawTrades || rawTrades.length === 0) {
    throw new Error('No trade data available for this user to analyze.');
  }

  // Step 2: Minimize data payload to save prompt tokens
  const minimizedTrades = rawTrades.map((t) => ({
    symbol: t.symbol,
    type: t.type,
    lotSize: t.lotSize,
    netPnl: t.netPnl,
    emotion: t.journal?.emotion || 'Neutral',
    duration: t.closeTime.seconds - t.openTime.seconds,
    isRevengeTrade: t.journal?.isRevengeTrade || false,
    strategy: t.journal?.strategy || 'Unknown',
  }));

  // Step 3: Initialize and call Gemini
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is not configured.');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  // Using gemini-1.5-flash for cost-effectiveness and fast JSON latency
  const model = genAI.getGenerativeModel({
    model: 'gemini-1.5-flash',
    systemInstruction: TRADE_ANALYZER_SYSTEM_PROMPT,
  });

  try {
    const prompt = `Analyze these trades: ${JSON.stringify(minimizedTrades)}`;
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const responseText = response.text();

    if (!responseText) {
      throw new Error('Empty response from Gemini.');
    }

    // Step 4: Parse and validate JSON structure
    const cleanedJson = sanitizeJsonString(responseText);
    let parsedReport;
    
    try {
      parsedReport = JSON.parse(cleanedJson);
    } catch (parseErr) {
      console.error('Gemini raw response:', responseText);
      throw new Error('Failed to parse AI response');
    }

    // Ensure basic required fields exist
    if (!parsedReport.letterGrade || parsedReport.overallScore === undefined) {
      throw new Error('AI response is missing required grade/score attributes.');
    }

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Build the AIReport document conforming to types/schema.ts
    const reportData: Omit<AIReport, 'id'> = {
      userId: uid,
      letterGrade: parsedReport.letterGrade,
      overallScore: Number(parsedReport.overallScore),
      strengths: parsedReport.strengths || [],
      weaknesses: parsedReport.weaknesses || [],
      blindSpots: parsedReport.blindSpots || [],
      generatedAt: Timestamp.now(),
    };

    // Save directly to 'ai_reports' collection
    const reportsCol = collection(db, 'ai_reports');
    const docRef = await addDoc(reportsCol, {
      ...reportData,
      periodStart: Timestamp.fromDate(thirtyDaysAgo),
      periodEnd: Timestamp.now(),
    });

    return {
      id: docRef.id,
      ...reportData,
    } as AIReport;

  } catch (error) {
    console.error('generateTradeReport execution failed:', error);
    throw error;
  }
}
