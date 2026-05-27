'use client';
import { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Rewind, FastForward } from 'lucide-react';
import { generateMockCandles } from '@/lib/mock/data';
import { formatCurrency } from '@/lib/utils/calculations';
import { CandleData } from '@/lib/types/trade';
import styles from './backtesting.module.css';

const timeframes = ['1m', '5m', '15m', '30m', '1H', '4H', '1D', '1W'];
const symbols = ['EURUSD', 'GBPJPY', 'XAUUSD', 'BTCUSD', 'NAS100', 'USDJPY', 'GBPUSD', 'XAGUSD'];

interface SimTrade {
  id: number;
  type: 'buy' | 'sell';
  entryPrice: number;
  exitPrice?: number;
  lotSize: number;
  sl: number;
  tp: number;
  pnl?: number;
  status: 'open' | 'closed';
}

export default function BacktestingPage() {
  const [symbol, setSymbol] = useState('EURUSD');
  const [timeframe, setTimeframe] = useState('1H');
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [currentIndex, setCurrentIndex] = useState(50);
  const [candles] = useState<CandleData[]>(() => generateMockCandles('EURUSD', 200));
  const [lotSize, setLotSize] = useState(0.10);
  const [slPips, setSlPips] = useState(25);
  const [tpPips, setTpPips] = useState(50);
  const [trades, setTrades] = useState<SimTrade[]>([]);
  const [balance, setBalance] = useState(10000);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const visibleCandles = candles.slice(0, currentIndex + 1);
  const currentCandle = candles[currentIndex];
  const openTrade = trades.find(t => t.status === 'open');

  // Playback logic
  useEffect(() => {
    if (playing && currentIndex < candles.length - 1) {
      intervalRef.current = setInterval(() => {
        setCurrentIndex(prev => {
          if (prev >= candles.length - 1) { setPlaying(false); return prev; }
          return prev + 1;
        });
      }, 1000 / speed);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [playing, speed, candles.length, currentIndex]);

  // Check SL/TP hits on each new candle
  useEffect(() => {
    if (!openTrade || !currentCandle) return;
    const isBuy = openTrade.type === 'buy';
    if (isBuy) {
      if (currentCandle.low <= openTrade.sl) closeTrade(openTrade.sl);
      else if (currentCandle.high >= openTrade.tp) closeTrade(openTrade.tp);
    } else {
      if (currentCandle.high >= openTrade.sl) closeTrade(openTrade.sl);
      else if (currentCandle.low <= openTrade.tp) closeTrade(openTrade.tp);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex]);

  const openPosition = (type: 'buy' | 'sell') => {
    if (openTrade || !currentCandle) return;
    const entry = currentCandle.close;
    const pipSize = symbol.includes('JPY') ? 0.01 : symbol.includes('XAU') ? 0.1 : symbol.includes('BTC') ? 1 : 0.0001;
    const sl = type === 'buy' ? entry - slPips * pipSize : entry + slPips * pipSize;
    const tp = type === 'buy' ? entry + tpPips * pipSize : entry - tpPips * pipSize;
    setTrades(prev => [...prev, { id: prev.length + 1, type, entryPrice: entry, lotSize, sl, tp, status: 'open' }]);
  };

  const closeTrade = (exitPrice?: number) => {
    if (!openTrade) return;
    const exit = exitPrice || currentCandle?.close || 0;
    const pipSize = symbol.includes('JPY') ? 0.01 : symbol.includes('XAU') ? 0.1 : symbol.includes('BTC') ? 1 : 0.0001;
    const dir = openTrade.type === 'buy' ? 1 : -1;
    const pnl = ((exit - openTrade.entryPrice) * dir / pipSize) * openTrade.lotSize * 10;
    setTrades(prev => prev.map(t => t.id === openTrade.id ? { ...t, exitPrice: exit, pnl, status: 'closed' as const } : t));
    setBalance(prev => prev + pnl);
  };

  const closedTrades = trades.filter(t => t.status === 'closed');
  const wins = closedTrades.filter(t => (t.pnl || 0) > 0).length;
  const winRate = closedTrades.length > 0 ? (wins / closedTrades.length * 100) : 0;
  const netPnl = closedTrades.reduce((s, t) => s + (t.pnl || 0), 0);

  // SVG chart rendering
  const chartW = 900;
  const chartH = 340;
  const candleW = Math.max(3, Math.min(12, chartW / Math.min(visibleCandles.length, 80)));
  const displayCandles = visibleCandles.slice(-80);
  const allPrices = displayCandles.flatMap(c => [c.high, c.low]);
  const minP = Math.min(...allPrices);
  const maxP = Math.max(...allPrices);
  const rangeP = maxP - minP || 1;
  const priceToY = (p: number) => chartH - 20 - ((p - minP) / rangeP) * (chartH - 40);

  return (
    <div className={styles.backtesting}>
      <div className="page-header">
        <h2 className="page-title">Strategy Backtesting</h2>
      </div>

      {/* Control Bar */}
      <div className={`glass-card-static ${styles.controlBar}`}>
        <div className={styles.controlGroup}>
          <label className="input-label">Symbol</label>
          <select className="input-field" style={{ width: 130 }} value={symbol} onChange={e => setSymbol(e.target.value)}>
            {symbols.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div className={styles.controlGroup}>
          <label className="input-label">Timeframe</label>
          <div className="tabs">
            {timeframes.map(tf => (
              <button key={tf} className={`tab ${tf === timeframe ? 'active' : ''}`} onClick={() => setTimeframe(tf)}>{tf}</button>
            ))}
          </div>
        </div>
        <div className={styles.controlGroup}>
          <label className="input-label">Strategy</label>
          <input className="input-field" style={{ width: 150 }} placeholder="Strategy name" />
        </div>
        <div className={styles.controlGroup}>
          <label className="input-label">Balance</label>
          <input className="input-field" style={{ width: 110 }} value={`$${balance.toFixed(0)}`} readOnly />
        </div>
      </div>

      <div className={styles.mainLayout}>
        {/* Chart Area */}
        <div className={styles.chartArea}>
          <div className="glass-card-static" style={{ padding: 12 }}>
            <div className={styles.chartHeader}>
              <span style={{ fontWeight: 600 }}>{symbol} · {timeframe}</span>
              {currentCandle && (
                <span className="text-mono text-secondary" style={{ fontSize: '0.8rem' }}>
                  O:{currentCandle.open.toFixed(5)} H:{currentCandle.high.toFixed(5)} L:{currentCandle.low.toFixed(5)} C:{currentCandle.close.toFixed(5)}
                </span>
              )}
            </div>
            <svg viewBox={`0 0 ${chartW} ${chartH}`} className={styles.chart}>
              {/* Grid lines */}
              {[0.2, 0.4, 0.6, 0.8].map(f => (
                <line key={f} x1="0" y1={chartH * f} x2={chartW} y2={chartH * f} stroke="var(--border-subtle)" strokeWidth="0.5" strokeDasharray="4 4" />
              ))}
              {/* Candles */}
              {displayCandles.map((c, i) => {
                const x = i * candleW + candleW / 2;
                const isGreen = c.close >= c.open;
                const bodyTop = priceToY(Math.max(c.open, c.close));
                const bodyBot = priceToY(Math.min(c.open, c.close));
                const bodyH = Math.max(1, bodyBot - bodyTop);
                return (
                  <g key={i}>
                    <line x1={x} y1={priceToY(c.high)} x2={x} y2={priceToY(c.low)} stroke={isGreen ? 'var(--accent-green)' : 'var(--accent-red)'} strokeWidth="1" />
                    <rect x={x - candleW * 0.35} y={bodyTop} width={candleW * 0.7} height={bodyH} fill={isGreen ? 'var(--accent-green)' : 'var(--accent-red)'} rx="1" />
                  </g>
                );
              })}
              {/* Open trade lines */}
              {openTrade && (
                <>
                  <line x1="0" y1={priceToY(openTrade.entryPrice)} x2={chartW} y2={priceToY(openTrade.entryPrice)} stroke="var(--accent-blue)" strokeWidth="1" strokeDasharray="4 4" />
                  <line x1="0" y1={priceToY(openTrade.sl)} x2={chartW} y2={priceToY(openTrade.sl)} stroke="var(--accent-red)" strokeWidth="1" strokeDasharray="3 3" />
                  <line x1="0" y1={priceToY(openTrade.tp)} x2={chartW} y2={priceToY(openTrade.tp)} stroke="var(--accent-green)" strokeWidth="1" strokeDasharray="3 3" />
                  <text x={chartW - 60} y={priceToY(openTrade.sl) - 4} fill="var(--accent-red)" fontSize="9" fontFamily="Inter">SL</text>
                  <text x={chartW - 60} y={priceToY(openTrade.tp) - 4} fill="var(--accent-green)" fontSize="9" fontFamily="Inter">TP</text>
                  <text x={chartW - 80} y={priceToY(openTrade.entryPrice) - 4} fill="var(--accent-blue)" fontSize="9" fontFamily="Inter">Entry</text>
                </>
              )}
            </svg>
          </div>

          {/* Playback Controls */}
          <div className={`glass-card-static ${styles.playback}`}>
            <div className={styles.playBtns}>
              <button className={styles.playBtn} onClick={() => setCurrentIndex(Math.max(0, currentIndex - 10))}><Rewind size={16} /></button>
              <button className={styles.playBtn} onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}><SkipBack size={16} /></button>
              <button className={`${styles.playBtn} ${styles.playMain}`} onClick={() => setPlaying(!playing)}>
                {playing ? <Pause size={20} /> : <Play size={20} />}
              </button>
              <button className={styles.playBtn} onClick={() => setCurrentIndex(Math.min(candles.length - 1, currentIndex + 1))}><SkipForward size={16} /></button>
              <button className={styles.playBtn} onClick={() => setCurrentIndex(Math.min(candles.length - 1, currentIndex + 10))}><FastForward size={16} /></button>
            </div>
            <div className={styles.speedBtns}>
              {[1, 2, 5, 10].map(s => (
                <button key={s} className={`tab ${speed === s ? 'active' : ''}`} onClick={() => setSpeed(s)}>{s}x</button>
              ))}
            </div>
            <div className={styles.progressWrap}>
              <div className="progress-bar">
                <div className="progress-bar-fill" style={{ width: `${(currentIndex / (candles.length - 1)) * 100}%` }} />
              </div>
              <span className="text-muted" style={{ fontSize: '0.7rem' }}>Candle {currentIndex + 1} / {candles.length}</span>
            </div>
          </div>
        </div>

        {/* Right Panel */}
        <div className={styles.rightPanel}>
          {/* Execution */}
          <div className="glass-card-static">
            <h5 style={{ marginBottom: 12 }}>Trade Execution</h5>
            <div className={styles.execBtns}>
              <button className={`btn btn-success ${styles.execBtn}`} onClick={() => openPosition('buy')} disabled={!!openTrade}>BUY</button>
              <button className={`btn btn-danger ${styles.execBtn}`} onClick={() => openPosition('sell')} disabled={!!openTrade}>SELL</button>
            </div>
            <div className="flex-col" style={{ gap: 10, marginTop: 12 }}>
              <div>
                <label className="input-label">Lot Size</label>
                <input className="input-field" type="number" step="0.01" value={lotSize} onChange={e => setLotSize(Number(e.target.value))} />
              </div>
              <div>
                <label className="input-label">Stop Loss (pips)</label>
                <input className="input-field" type="number" value={slPips} onChange={e => setSlPips(Number(e.target.value))} />
              </div>
              <div>
                <label className="input-label">Take Profit (pips)</label>
                <input className="input-field" type="number" value={tpPips} onChange={e => setTpPips(Number(e.target.value))} />
              </div>
            </div>
            {openTrade && (
              <button className="btn btn-ghost" style={{ width: '100%', marginTop: 12 }} onClick={() => closeTrade()}>Close Position</button>
            )}
          </div>

          {/* Open Position */}
          {openTrade && currentCandle && (
            <div className="glass-card-static" style={{ marginTop: 12 }}>
              <h5 style={{ marginBottom: 8 }}>Open Position</h5>
              <div className={styles.posInfo}>
                <div className="flex-between"><span className="text-muted">Type</span><span className={`pill ${openTrade.type === 'buy' ? 'pill-buy' : 'pill-sell'}`}>{openTrade.type.toUpperCase()}</span></div>
                <div className="flex-between"><span className="text-muted">Entry</span><span className="text-mono">{openTrade.entryPrice.toFixed(5)}</span></div>
                <div className="flex-between"><span className="text-muted">Current</span><span className="text-mono">{currentCandle.close.toFixed(5)}</span></div>
                <div className="flex-between">
                  <span className="text-muted">P&L</span>
                  <span className="text-mono" style={{ fontWeight: 700, color: ((currentCandle.close - openTrade.entryPrice) * (openTrade.type === 'buy' ? 1 : -1)) >= 0 ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                    {formatCurrency(((currentCandle.close - openTrade.entryPrice) * (openTrade.type === 'buy' ? 1 : -1)) * openTrade.lotSize * 100000)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Stats */}
          <div className="glass-card-static" style={{ marginTop: 12 }}>
            <h5 style={{ marginBottom: 8 }}>Statistics</h5>
            <div className={styles.posInfo}>
              <div className="flex-between"><span className="text-muted">Total Trades</span><span className="text-mono">{closedTrades.length}</span></div>
              <div className="flex-between"><span className="text-muted">Wins / Losses</span><span className="text-mono">{wins} / {closedTrades.length - wins}</span></div>
              <div className="flex-between"><span className="text-muted">Win Rate</span><span className="text-mono">{winRate.toFixed(1)}%</span></div>
              <div className="flex-between"><span className="text-muted">Net P&L</span><span className="text-mono" style={{ color: netPnl >= 0 ? 'var(--accent-green)' : 'var(--accent-red)', fontWeight: 700 }}>{formatCurrency(netPnl)}</span></div>
              <div className="flex-between"><span className="text-muted">Balance</span><span className="text-mono" style={{ fontWeight: 700 }}>{formatCurrency(balance)}</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
