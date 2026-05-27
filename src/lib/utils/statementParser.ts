import { Trade, AssetType, TradeType, TradeStatus, SessionType, TradeSource } from '../types/trade';

interface ParsedTrade {
  ticket: number;
  symbol: string;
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
}

/**
 * Detects asset type based on symbol name
 */
function getAssetType(symbol: string): AssetType {
  const sym = symbol.toUpperCase().trim();
  if (sym.includes('BTC') || sym.includes('ETH') || sym.includes('SOL') || sym.includes('USDT')) {
    return 'crypto';
  }
  if (sym.includes('XAU') || sym.includes('GOLD') || sym.includes('XAG') || sym.includes('OIL') || sym.includes('WTI')) {
    return 'commodity';
  }
  if (sym.includes('NAS') || sym.includes('US100') || sym.includes('SPX') || sym.includes('US500') || sym.includes('GER') || sym.includes('DE30') || sym.includes('HK50')) {
    return 'index';
  }
  if (sym.length === 6 || sym.includes('.') || sym.includes('-') || sym.includes('_')) {
    // Standard forex pairs are 6 characters (e.g. EURUSD, GBPJPY)
    const pureAlpha = sym.replace(/[^A-Z]/g, '');
    if (pureAlpha.length === 6) return 'forex';
  }
  return 'stock';
}

/**
 * Calculates session name based on open hour in UTC
 */
function getSessionFromTime(openTime: Date): SessionType {
  const hour = openTime.getUTCHours();
  if (hour >= 0 && hour < 8) return 'asian';
  if (hour >= 8 && hour < 13) return 'london';
  if (hour >= 13 && hour < 17) return 'overlap'; // London/NY overlap
  return 'newyork';
}

/**
 * Parse Date strings in various formats
 * Support: YYYY.MM.DD HH:MM:SS, YYYY-MM-DD HH:MM:SS, DD.MM.YYYY, etc.
 */
function parseDate(dateStr: string): Date {
  const cleaned = dateStr.trim().replace(/\./g, '-');
  const d = new Date(cleaned);
  if (!isNaN(d.getTime())) return d;
  
  // Fallback regex for standard MT4 reports (e.g. 2026.05.20 10:15:00)
  const regex = /^(\d{4})[-/](\d{2})[-/](\d{2})\s+(\d{2}):(\d{2}):(\d{2})/;
  const match = cleaned.match(regex);
  if (match) {
    return new Date(
      Date.UTC(
        parseInt(match[1]),
        parseInt(match[2]) - 1,
        parseInt(match[3]),
        parseInt(match[4]),
        parseInt(match[5]),
        parseInt(match[6])
      )
    );
  }
  return new Date();
}

/**
 * Parses MT4/MT5 HTML report statements
 */
export function parseHtmlStatement(htmlText: string): ParsedTrade[] {
  if (typeof window === 'undefined') return [];
  
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlText, 'text/html');
  const rows = doc.querySelectorAll('tr');
  
  let headerIndex: Record<string, number> = {};
  const trades: ParsedTrade[] = [];
  
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    const cells = row.querySelectorAll('td, th');
    const cellTexts = Array.from(cells).map(c => c.textContent?.trim().toLowerCase() || '');
    
    // 1. Identify header row
    if (
      cellTexts.includes('ticket') && 
      (cellTexts.includes('item') || cellTexts.includes('symbol')) &&
      cellTexts.includes('type') &&
      (cellTexts.includes('size') || cellTexts.includes('volume') || cellTexts.includes('lots'))
    ) {
      headerIndex = {
        ticket: cellTexts.findIndex(t => t.includes('ticket')),
        openTime: cellTexts.findIndex(t => t.includes('open time') || t.includes('time') && !t.includes('close')),
        type: cellTexts.findIndex(t => t.includes('type')),
        lotSize: cellTexts.findIndex(t => t.includes('size') || t.includes('volume') || t.includes('lots')),
        symbol: cellTexts.findIndex(t => t.includes('item') || t.includes('symbol')),
        openPrice: cellTexts.findIndex(t => t.includes('open price') || t.includes('price') && !t.includes('close') && !t.includes('open time')),
        stopLoss: cellTexts.findIndex(t => t.includes('s/l') || t.includes('sl') || t.includes('stop loss')),
        takeProfit: cellTexts.findIndex(t => t.includes('t/p') || t.includes('tp') || t.includes('take profit')),
        closeTime: cellTexts.findIndex(t => t.includes('close time') || t.includes('time') && t.includes('close')),
        closePrice: cellTexts.findIndex(t => t.includes('close price') || t.includes('price') && t.includes('close')),
        commission: cellTexts.findIndex(t => t.includes('commission')),
        swap: cellTexts.findIndex(t => t.includes('swap')),
        pnl: cellTexts.findIndex(t => t.includes('profit') || t.includes('pnl')),
      };
      
      // Correct for overlap where "time" match gets mixed up
      const timeIndices = cellTexts.reduce((acc, val, idx) => {
        if (val.includes('time')) acc.push(idx);
        return acc;
      }, [] as number[]);
      if (timeIndices.length >= 2) {
        headerIndex.openTime = timeIndices[0];
        headerIndex.closeTime = timeIndices[1];
      }
      
      continue;
    }
    
    // 2. Parse data rows if header is found
    if (Object.keys(headerIndex).length > 0) {
      const ticketVal = parseInt(cells[headerIndex.ticket]?.textContent || '');
      if (isNaN(ticketVal)) continue; // Skip non-numerical ticket rows
      
      const typeText = cells[headerIndex.type]?.textContent?.trim().toLowerCase() || '';
      if (typeText !== 'buy' && typeText !== 'sell') continue; // Skip balance adjustments, deposits, cancellations
      
      const symbolVal = cells[headerIndex.symbol]?.textContent?.trim().toUpperCase() || '';
      const lotVal = parseFloat(cells[headerIndex.lotSize]?.textContent?.replace(/,/g, '') || '0');
      const openPriceVal = parseFloat(cells[headerIndex.openPrice]?.textContent?.replace(/,/g, '') || '0');
      const slVal = parseFloat(cells[headerIndex.stopLoss]?.textContent?.replace(/,/g, '') || '0');
      const tpVal = parseFloat(cells[headerIndex.takeProfit]?.textContent?.replace(/,/g, '') || '0');
      const closePriceVal = parseFloat(cells[headerIndex.closePrice]?.textContent?.replace(/,/g, '') || '0');
      const commissionVal = parseFloat(cells[headerIndex.commission]?.textContent?.replace(/,/g, '') || '0');
      const swapVal = parseFloat(cells[headerIndex.swap]?.textContent?.replace(/,/g, '') || '0');
      const pnlVal = parseFloat(cells[headerIndex.pnl]?.textContent?.replace(/,/g, '') || '0');
      
      const openTimeVal = parseDate(cells[headerIndex.openTime]?.textContent || '');
      const closeTimeVal = parseDate(cells[headerIndex.closeTime]?.textContent || '');
      
      trades.push({
        ticket: ticketVal,
        symbol: symbolVal,
        type: typeText as TradeType,
        lotSize: lotVal,
        openPrice: openPriceVal,
        closePrice: closePriceVal,
        stopLoss: isNaN(slVal) ? 0 : slVal,
        takeProfit: isNaN(tpVal) ? 0 : tpVal,
        openTime: openTimeVal,
        closeTime: closeTimeVal,
        commission: isNaN(commissionVal) ? 0 : commissionVal,
        swap: isNaN(swapVal) ? 0 : swapVal,
        pnl: pnlVal,
      });
    }
  }
  
  return trades;
}

/**
 * Parses generic CSV exported statements
 */
export function parseCsvStatement(csvText: string): ParsedTrade[] {
  const lines = csvText.split('\n');
  if (lines.length < 2) return [];
  
  // Find header row and parse mapping
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  const headerIndex = {
    ticket: headers.findIndex(h => h.includes('ticket') || h.includes('id')),
    symbol: headers.findIndex(h => h.includes('symbol') || h.includes('item') || h.includes('pair') || h.includes('ticker')),
    type: headers.findIndex(h => h.includes('type') || h.includes('side') || h.includes('action')),
    lotSize: headers.findIndex(h => h.includes('lot') || h.includes('size') || h.includes('volume')),
    openPrice: headers.findIndex(h => h.includes('open price') || h.includes('entry price') || h.includes('openprice')),
    closePrice: headers.findIndex(h => h.includes('close price') || h.includes('exit price') || h.includes('closeprice')),
    stopLoss: headers.findIndex(h => h.includes('sl') || h.includes('stop loss') || h.includes('stoploss')),
    takeProfit: headers.findIndex(h => h.includes('tp') || h.includes('take profit') || h.includes('takeprofit')),
    openTime: headers.findIndex(h => h.includes('open time') || h.includes('opentime') || h.includes('open date')),
    closeTime: headers.findIndex(h => h.includes('close time') || h.includes('closetime') || h.includes('close date')),
    commission: headers.findIndex(h => h.includes('commission') || h.includes('comm')),
    swap: headers.findIndex(h => h.includes('swap')),
    pnl: headers.findIndex(h => h.includes('profit') || h.includes('pnl') || h.includes('net')),
  };
  
  // Verify basic header requirements
  if (headerIndex.symbol === -1 || headerIndex.type === -1 || headerIndex.pnl === -1) {
    return []; // Invalid CSV structure
  }
  
  const trades: ParsedTrade[] = [];
  
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    const cells = line.split(',').map(c => c.replace(/"/g, '').trim());
    if (cells.length < headers.length) continue;
    
    const typeText = cells[headerIndex.type]?.toLowerCase();
    const isBuy = typeText.includes('buy') || typeText.includes('long');
    const isSell = typeText.includes('sell') || typeText.includes('short');
    
    if (!isBuy && !isSell) continue;
    
    const ticketVal = headerIndex.ticket !== -1 ? parseInt(cells[headerIndex.ticket]) : Math.floor(10000000 + Math.random() * 90000000);
    const symbolVal = cells[headerIndex.symbol]?.toUpperCase() || '';
    const lotVal = headerIndex.lotSize !== -1 ? parseFloat(cells[headerIndex.lotSize]) : 0.1;
    const openPriceVal = headerIndex.openPrice !== -1 ? parseFloat(cells[headerIndex.openPrice]) : 0;
    const closePriceVal = headerIndex.closePrice !== -1 ? parseFloat(cells[headerIndex.closePrice]) : 0;
    const slVal = headerIndex.stopLoss !== -1 ? parseFloat(cells[headerIndex.stopLoss]) : 0;
    const tpVal = headerIndex.takeProfit !== -1 ? parseFloat(cells[headerIndex.takeProfit]) : 0;
    const commissionVal = headerIndex.commission !== -1 ? parseFloat(cells[headerIndex.commission]) : 0;
    const swapVal = headerIndex.swap !== -1 ? parseFloat(cells[headerIndex.swap]) : 0;
    const pnlVal = parseFloat(cells[headerIndex.pnl]) || 0;
    
    const openTimeVal = headerIndex.openTime !== -1 ? parseDate(cells[headerIndex.openTime]) : new Date();
    const closeTimeVal = headerIndex.closeTime !== -1 ? parseDate(cells[headerIndex.closeTime]) : new Date();
    
    trades.push({
      ticket: isNaN(ticketVal) ? 0 : ticketVal,
      symbol: symbolVal,
      type: isBuy ? 'buy' : 'sell',
      lotSize: isNaN(lotVal) ? 0.1 : lotVal,
      openPrice: isNaN(openPriceVal) ? 0 : openPriceVal,
      closePrice: isNaN(closePriceVal) ? 0 : closePriceVal,
      stopLoss: isNaN(slVal) ? 0 : slVal,
      takeProfit: isNaN(tpVal) ? 0 : tpVal,
      openTime: openTimeVal,
      closeTime: closeTimeVal,
      commission: isNaN(commissionVal) ? 0 : commissionVal,
      swap: isNaN(swapVal) ? 0 : swapVal,
      pnl: pnlVal,
    });
  }
  
  return trades;
}

/**
 * Transforms parsed trades into database-ready Schema Trades
 */
export function convertToSchemaTrades(
  parsedTrades: ParsedTrade[],
  userId: string,
  accountId: string = 'manual_import'
): Trade[] {
  return parsedTrades.map((t, idx) => {
    // Estimate pips calculation
    let pnlPips = 0;
    const isForex = getAssetType(t.symbol) === 'forex';
    const isJpy = t.symbol.includes('JPY');
    const factor = isForex ? (isJpy ? 100 : 10000) : 1;
    if (t.openPrice > 0 && t.closePrice > 0) {
      pnlPips = (t.closePrice - t.openPrice) * factor * (t.type === 'buy' ? 1 : -1);
    }
    
    const duration = Math.floor((t.closeTime.getTime() - t.openTime.getTime()) / 1000);
    
    return {
      id: `${accountId}-trade-${t.ticket || idx}-${Math.floor(Math.random() * 10000)}`,
      userId,
      accountId,
      ticket: t.ticket || Math.floor(Math.random() * 9000000),
      symbol: t.symbol,
      assetType: getAssetType(t.symbol),
      type: t.type,
      lotSize: t.lotSize,
      openPrice: t.openPrice,
      closePrice: t.closePrice,
      stopLoss: t.stopLoss,
      takeProfit: t.takeProfit,
      openTime: t.openTime,
      closeTime: t.closeTime,
      commission: t.commission,
      swap: t.swap,
      pnl: t.pnl,
      pnlPips: Math.round(pnlPips * 10) / 10,
      duration: isNaN(duration) ? 0 : duration,
      status: 'closed',
      journal: {
        notes: `Imported via account history file sync. Symbol: ${t.symbol}. Ticket: ${t.ticket || 'N/A'}.`,
        strategy: 'Imported',
        setupType: 'Imported',
        emotion: 'neutral',
        rating: 3,
        screenshots: [],
        preTradeChecklist: [],
        tags: ['imported'],
        isRevengeTrade: false,
      },
      session: getSessionFromTime(t.openTime),
      source: accountId.includes('mt4') ? 'mt4_sync' : accountId.includes('mt5') ? 'mt5_sync' : 'manual',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  });
}
