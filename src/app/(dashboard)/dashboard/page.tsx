'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  Target,
  BarChart3,
  Hash,
  ArrowUpRight,
  RefreshCw,
  LineChart,
} from 'lucide-react';
import { useAuth } from '@/lib/firebase/AuthContext';
import { getTrades, getLatestAIReport } from '@/lib/firebase/firestore';
import { calculateUserStats, calculateEquityCurve, calculateDailyPnL } from '@/lib/utils/tradeStats';
import { formatCurrency, formatPercent } from '@/lib/utils/calculations';
import { Trade } from '@/lib/types/trade';
import MetricCard from '@/components/common/MetricCard';
import EquityCurve from '@/components/charts/EquityCurve';
import styles from './page.module.css';

/* ─── Framer Motion Orchestration ───────────────────── */
const stagger = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.05 },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring' as const, stiffness: 260, damping: 24 },
  },
};

export default function DashboardPage() {
  const { user, profile, loading: authLoading } = useAuth();
  
  const [trades, setTrades] = useState<Trade[]>([]);
  const [latestReport, setLatestReport] = useState<any>(null);
  const [dbLoading, setDbLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const [animatedPnl, setAnimatedPnl] = useState(0);
  const [animatedWinRate, setAnimatedWinRate] = useState(0);

  // Load Firestore data
  const loadData = async () => {
    if (!user) return;
    try {
      setDbLoading(true);
      const [fetchedTrades, report] = await Promise.all([
        getTrades(user.uid, 100),
        getLatestAIReport(user.uid),
      ]);
      setTrades(fetchedTrades);
      setLatestReport(report);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setDbLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  // Compute stats, equity, and daily PnL
  const stats = useMemo(() => {
    return calculateUserStats(trades, latestReport?.letterGrade || 'N/A');
  }, [trades, latestReport]);

  const equityCurveData = useMemo(() => {
    return calculateEquityCurve(trades, 10000);
  }, [trades]);

  const dailyPnLRecord = useMemo(() => {
    return calculateDailyPnL(trades);
  }, [trades]);

  const formattedEquityData = useMemo(() => {
    return equityCurveData.map((item) => ({
      date: item.date,
      balance: item.equity,
    }));
  }, [equityCurveData]);

  // Count-up animation
  useEffect(() => {
    if (trades.length === 0) return;
    const duration = 1000;
    const steps = 30;
    const pnlStep = stats.totalPnl / steps;
    const wrStep = stats.winRate / steps;
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setAnimatedPnl(pnlStep * i);
      setAnimatedWinRate(wrStep * i);
      if (i >= steps) {
        setAnimatedPnl(stats.totalPnl);
        setAnimatedWinRate(stats.winRate);
        clearInterval(interval);
      }
    }, duration / steps);
    return () => clearInterval(interval);
  }, [stats.totalPnl, stats.winRate, trades.length]);

  const recentTrades = useMemo(() => {
    return trades.slice(0, 8);
  }, [trades]);

  // Calendar heatmap data
  const heatmapDays = useMemo(() => {
    const today = new Date();
    const days = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      days.push({ date: key, pnl: dailyPnLRecord[key] || 0, dayOfWeek: d.getDay() });
    }
    return days;
  }, [dailyPnLRecord]);

  const handleSyncBroker = async () => {
    if (!user) return;
    setSyncing(true);
    try {
      const res = await fetch('/api/sync/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.uid,
          accountId: 'mt5-dem-99',
          server: 'ICMarkets-Demo',
          password: 'investor_pass',
        }),
      });
      if (res.ok) {
        await loadData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSyncing(false);
    }
  };

  const displayName = profile?.displayName?.split(' ')[0] || user?.email?.split('@')[0] || 'Trader';

  // 1. Loading State
  if (authLoading || (dbLoading && trades.length === 0)) {
    return (
      <div className={styles.loadingContainer}>
        <RefreshCw className={styles.spinner} size={40} />
        <p style={{ color: 'var(--text-secondary)' }}>Gathering trading performance logs...</p>
      </div>
    );
  }

  // 2. Empty State
  if (trades.length === 0) {
    return (
      <motion.div variants={stagger} initial="hidden" animate="show" style={{ padding: '12px' }}>
        <motion.div className={styles.pageHeader} variants={fadeUp}>
          <div className={styles.greeting}>
            <h1>Welcome back, {displayName}</h1>
            <p className={styles.greetingSub}>
              Let's connect your first trading account to unlock analytical insights.
            </p>
          </div>
        </motion.div>

        <motion.div className={styles.emptyState} variants={fadeUp}>
          <LineChart size={48} className={styles.emptyIcon} />
          <h3>No Trading Logs Found</h3>
          <p>
            Your dashboard is currently waiting for trading data. You can sync an account from your broker (e.g. MT4/MT5) or upload an exported statement history directly.
          </p>
          <div className={styles.emptyActions}>
            <Link href="/connect" className="btn btn-primary btn-lg">
              Connect Broker / Import Statement
            </Link>
            <Link href="/journal" className="btn btn-ghost btn-lg">
              Log Manual Trade
            </Link>
          </div>
        </motion.div>
      </motion.div>
    );
  }

  // 3. Populate Active Dashboard
  return (
    <motion.div variants={stagger} initial="hidden" animate="show">
      {/* ── Page Header ─────────────────────────────── */}
      <motion.div className={styles.pageHeader} variants={fadeUp}>
        <div className={styles.greeting}>
          <h1>Welcome back, {displayName}</h1>
          <p className={styles.greetingSub}>
            Your dynamic stats are computed directly from your Firestore account sync.
          </p>
        </div>
        <button className={styles.syncBtn} onClick={handleSyncBroker} disabled={syncing}>
          <RefreshCw size={16} className={syncing ? styles.spinner : ''} />
          {syncing ? 'Syncing...' : 'Sync Broker'}
        </button>
      </motion.div>

      {/* ── KPI Cards Grid ──────────────────────────── */}
      <motion.div className={styles.kpiGrid} variants={stagger}>
        <MetricCard
          title="Total Net P&L"
          value={formatCurrency(animatedPnl)}
          trend={0}
          isProfit={stats.totalPnl >= 0}
          icon={<TrendingUp size={20} />}
          subtitle="Real net performance"
        />
        <MetricCard
          title="Win Rate"
          value={formatPercent(animatedWinRate)}
          trend={0}
          isProfit={stats.winRate >= 50}
          icon={<Target size={20} />}
          subtitle="Closed trades ratio"
        />
        <MetricCard
          title="Profit Factor"
          value={stats.profitFactor.toFixed(2)}
          trend={0}
          isProfit={stats.profitFactor >= 1.5}
          icon={<BarChart3 size={20} />}
          subtitle="Gross profit / Gross loss"
        />
        <MetricCard
          title="Total Trades"
          value={stats.totalTrades}
          trend={0}
          isProfit={true}
          icon={<Hash size={20} />}
          subtitle="Synced count"
        />
      </motion.div>

      {/* ── Equity Curve / Performance Overview ─────── */}
      {formattedEquityData.length > 0 && (
        <EquityCurve data={formattedEquityData} defaultTimeframe="ALL" />
      )}

      {/* ── Drawdown + Calendar Heatmap ─────────────── */}
      <motion.div className={styles.bottomGrid} variants={stagger}>
        {/* Drawdown */}
        <motion.div className={styles.glassPanel} variants={fadeUp}>
          <h4 className={styles.panelTitle}>Drawdown</h4>
          <svg viewBox="0 0 400 120" className={styles.drawdownChart}>
            <defs>
              <linearGradient id="ddGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-loss)" stopOpacity="0.4" />
                <stop offset="100%" stopColor="var(--color-loss)" stopOpacity="0" />
              </linearGradient>
            </defs>
            {equityCurveData.length > 1 && (() => {
              let peak = equityCurveData[0].equity;
              const drawdowns = equityCurveData.map((d) => {
                if (d.equity > peak) peak = d.equity;
                return peak > 0 ? ((peak - d.equity) / peak) * 100 : 0;
              });
              const maxDD = Math.max(...drawdowns, 1);
              const points = drawdowns.map((dd, i) => {
                const x = (i / (drawdowns.length - 1)) * 400;
                const y = 10 + (dd / maxDD) * 100;
                return `${x},${y}`;
              });
              const linePath = `M${points.join(' L')}`;
              const areaPath = `${linePath} L400,115 L0,115 Z`;
              return (
                <>
                  <path d={areaPath} fill="url(#ddGrad)" />
                  <path d={linePath} fill="none" stroke="var(--color-loss)" strokeWidth="1.5" />
                </>
              );
            })()}
          </svg>
        </motion.div>

        {/* Calendar Heatmap */}
        <motion.div className={styles.glassPanel} variants={fadeUp}>
          <h4 className={styles.panelTitle}>Daily P&L Heatmap</h4>
          <div className={styles.heatmapGrid}>
            {heatmapDays
              .filter((d) => d.dayOfWeek !== 0 && d.dayOfWeek !== 6)
              .map((day) => {
                const intensity = Math.min(Math.abs(day.pnl) / 400, 1);
                const bg =
                  day.pnl > 0
                    ? `rgba(16, 185, 129, ${0.15 + intensity * 0.6})`
                    : day.pnl < 0
                      ? `rgba(239, 68, 68, ${0.15 + intensity * 0.6})`
                      : 'var(--border-subtle)';
                return (
                  <div
                    key={day.date}
                    className={styles.heatmapCell}
                    style={{ background: bg }}
                    title={`${day.date}: ${formatCurrency(day.pnl)}`}
                  >
                    <span className={styles.heatmapDay}>
                      {new Date(day.date + 'T12:00:00').getDate()}
                    </span>
                  </div>
                );
              })}
          </div>
        </motion.div>
      </motion.div>

      {/* ── Recent Trades Table ─────────────────────── */}
      <motion.div className={styles.glassPanel} variants={fadeUp}>
        <div className={styles.tradesHeader}>
          <h4 className={styles.tradesTitle}>Recent Trades</h4>
          <Link href="/journal" className={styles.viewAllBtn}>
            View All <ArrowUpRight size={14} />
          </Link>
        </div>
        <div className={styles.tableWrap}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Symbol</th>
                <th>Type</th>
                <th style={{ textAlign: 'right' }}>Lot</th>
                <th style={{ textAlign: 'right' }}>P&L</th>
                <th style={{ textAlign: 'right' }}>Pips</th>
                <th>Duration</th>
                <th>Strategy</th>
              </tr>
            </thead>
            <tbody>
              {recentTrades.map((trade) => (
                <tr key={trade.id}>
                  <td style={{ color: 'var(--text-secondary)' }}>
                    {new Date(trade.closeTime).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </td>
                  <td style={{ fontWeight: 600 }}>{trade.symbol}</td>
                  <td>
                    <span className={`pill ${trade.type === 'buy' ? 'pill-buy' : 'pill-sell'}`}>
                      {trade.type.toUpperCase()}
                    </span>
                  </td>
                  <td className={styles.numericCell}>{trade.lotSize.toFixed(2)}</td>
                  <td
                    className={styles.numericCell}
                    style={{
                      color: trade.pnl >= 0 ? 'var(--color-profit)' : 'var(--color-loss)',
                      fontWeight: 600,
                    }}
                  >
                    {trade.pnl >= 0 ? '+' : ''}
                    {formatCurrency(trade.pnl)}
                  </td>
                  <td
                    className={styles.numericCell}
                    style={{
                      color: (trade.pnlPips || 0) >= 0 ? 'var(--color-profit)' : 'var(--color-loss)',
                    }}
                  >
                    {(trade.pnlPips || 0) >= 0 ? '+' : ''}
                    {(trade.pnlPips || 0).toFixed(1)}
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>
                    {trade.duration < 3600
                      ? `${Math.floor(trade.duration / 60)}m`
                      : `${Math.floor(trade.duration / 3600)}h`}
                  </td>
                  <td>
                    <span className="pill pill-tag">{trade.journal?.strategy || 'Manual'}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </motion.div>
  );
}
