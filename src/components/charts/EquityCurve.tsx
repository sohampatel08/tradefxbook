'use client';

import { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '@/components/common/ThemeProvider';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler,
  type ChartOptions,
  type ChartData,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import styles from './EquityCurve.module.css';

/* ─── Register Chart.js modules ─────────────────────── */
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler);

/* ─── Types ─────────────────────────────────────────── */
export interface EquityPoint {
  date: string;
  balance: number;
}

export type Timeframe = '1W' | '1M' | '3M' | 'YTD' | 'ALL';

export interface EquityCurveProps {
  /** Array of date/balance data points */
  data?: EquityPoint[];
  /** Initial timeframe selection */
  defaultTimeframe?: Timeframe;
}

/* ─── Fallback Mock Data (renders immediately) ──────── */
const MOCK_DATA: EquityPoint[] = (() => {
  const points: EquityPoint[] = [];
  let balance = 10000;
  const start = new Date('2025-06-01');
  for (let i = 0; i < 180; i++) {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    // Simulate realistic equity growth with volatility
    const dailyReturn = (Math.random() - 0.42) * 120;
    balance = Math.max(balance + dailyReturn, 5000);
    points.push({
      date: d.toISOString().split('T')[0],
      balance: Math.round(balance * 100) / 100,
    });
  }
  return points;
})();

const TIMEFRAMES: Timeframe[] = ['1W', '1M', '3M', 'YTD', 'ALL'];

/* ─── Helpers ───────────────────────────────────────── */
function filterByTimeframe(data: EquityPoint[], tf: Timeframe): EquityPoint[] {
  if (tf === 'ALL' || data.length === 0) return data;
  const now = new Date(data[data.length - 1].date);
  let cutoff: Date;
  switch (tf) {
    case '1W':
      cutoff = new Date(now);
      cutoff.setDate(cutoff.getDate() - 7);
      break;
    case '1M':
      cutoff = new Date(now);
      cutoff.setMonth(cutoff.getMonth() - 1);
      break;
    case '3M':
      cutoff = new Date(now);
      cutoff.setMonth(cutoff.getMonth() - 3);
      break;
    case 'YTD':
      cutoff = new Date(now.getFullYear(), 0, 1);
      break;
    default:
      return data;
  }
  return data.filter((p) => new Date(p.date) >= cutoff);
}

function formatCurrencyShort(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}K`;
  return `$${value.toFixed(0)}`;
}

/* ─── Component ─────────────────────────────────────── */
export default function EquityCurve({
  data,
  defaultTimeframe = '3M',
}: EquityCurveProps) {
  const [timeframe, setTimeframe] = useState<Timeframe>(defaultTimeframe);
  const chartRef = useRef<ChartJS<'line'>>(null);
  const { theme } = useTheme();

  const sourceData = data && data.length > 0 ? data : MOCK_DATA;
  const filtered = useMemo(() => filterByTimeframe(sourceData, timeframe), [sourceData, timeframe]);

  /* Summary stats */
  const stats = useMemo(() => {
    if (filtered.length < 2) return { change: 0, changePercent: 0, high: 0, low: 0 };
    const first = filtered[0].balance;
    const last = filtered[filtered.length - 1].balance;
    const change = last - first;
    const changePercent = first > 0 ? (change / first) * 100 : 0;
    const high = Math.max(...filtered.map((p) => p.balance));
    const low = Math.min(...filtered.map((p) => p.balance));
    return { change, changePercent, high, low };
  }, [filtered]);

  const isPositive = stats.change >= 0;

  /* ─── Build gradient ref ──────────────────────────── */
  const createGradient = useCallback((ctx: CanvasRenderingContext2D, chartArea: { top: number; bottom: number }) => {
    const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
    const primary = typeof window !== 'undefined'
      ? (getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim() || '#3DDAD7')
      : '#3DDAD7';
    if (isPositive) {
      gradient.addColorStop(0, primary + '33');
      gradient.addColorStop(0.6, primary + '0d');
      gradient.addColorStop(1, primary + '00');
    } else {
      gradient.addColorStop(0, 'rgba(239, 68, 68, 0.20)');
      gradient.addColorStop(0.6, 'rgba(239, 68, 68, 0.05)');
      gradient.addColorStop(1, 'rgba(239, 68, 68, 0.00)');
    }
    return gradient;
  }, [isPositive, theme]);

  /* ─── Chart.js Data ───────────────────────────────── */
  const chartData: ChartData<'line'> = useMemo(() => {
    const primary = typeof window !== 'undefined'
      ? (getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim() || '#3DDAD7')
      : '#3DDAD7';
    return {
      labels: filtered.map((p) => {
        const d = new Date(p.date + 'T12:00:00');
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      }),
      datasets: [
        {
          data: filtered.map((p) => p.balance),
          borderColor: isPositive ? primary : '#EF4444',
          borderWidth: 2,
          tension: 0.4,
          fill: true,
          backgroundColor: (context: { chart: ChartJS }) => {
            const { chart } = context;
            const { ctx, chartArea } = chart;
            if (!chartArea) return 'transparent';
            return createGradient(ctx, chartArea);
          },
          pointRadius: 0,
          pointHoverRadius: 6,
          pointHoverBackgroundColor: isPositive ? primary : '#EF4444',
          pointHoverBorderColor: '#ffffff',
          pointHoverBorderWidth: 2,
        },
      ],
    };
  }, [filtered, isPositive, createGradient, theme]);

  /* ─── Chart.js Options ────────────────────────────── */
  const chartOptions: ChartOptions<'line'> = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0B1326',
        titleColor: '#94A3B8',
        bodyColor: '#F1F5F9',
        borderColor: 'rgba(255, 255, 255, 0.08)',
        borderWidth: 1,
        cornerRadius: 8,
        padding: 12,
        titleFont: {
          family: "'Space Grotesk', sans-serif",
          size: 11,
          weight: 500 as const,
        },
        bodyFont: {
          family: "'Space Grotesk', sans-serif",
          size: 13,
          weight: 700 as const,
        },
        displayColors: false,
        callbacks: {
          title: (items) => items[0]?.label || '',
          label: (item) => {
            const val = item.parsed.y;
            if (val === null || val === undefined) return '';
            return `$${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: {
          color: '#64748B',
          font: {
            family: "'Space Grotesk', sans-serif",
            size: 10,
            weight: 500 as const,
          },
          maxTicksLimit: 8,
          maxRotation: 0,
        },
      },
      y: {
        position: 'right' as const,
        grid: {
          color: 'rgba(255, 255, 255, 0.05)',
        },
        border: { display: false },
        ticks: {
          color: '#64748B',
          font: {
            family: "'Space Grotesk', sans-serif",
            size: 10,
            weight: 500 as const,
          },
          callback: (tickValue: string | number) => {
            const val = typeof tickValue === 'number' ? tickValue : parseFloat(tickValue);
            return formatCurrencyShort(val);
          },
          maxTicksLimit: 6,
        },
      },
    },
  }), []);

  /* Redraw gradient on resize */
  useEffect(() => {
    const chart = chartRef.current;
    if (chart) chart.update();
  }, [timeframe]);

  return (
    <motion.div
      className={styles.wrapper}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring' as const, stiffness: 260, damping: 24, delay: 0.1 }}
    >
      {/* ── Header ──────────────────────────────────── */}
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <h4 className={styles.title}>Account Equity</h4>
          <span className={styles.subtitle}>
            {filtered.length} data points · {timeframe} view
          </span>
        </div>

        <div className={styles.timeframes}>
          {TIMEFRAMES.map((tf) => (
            <button
              key={tf}
              className={tf === timeframe ? styles.tfBtnActive : styles.tfBtn}
              onClick={() => setTimeframe(tf)}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* ── Chart Canvas ────────────────────────────── */}
      <div className={styles.chartContainer}>
        <Line ref={chartRef} data={chartData} options={chartOptions} />
      </div>

      {/* ── Summary Stats ───────────────────────────── */}
      <div className={styles.statsRow}>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Change</span>
          <span className={`${styles.statValue} ${isPositive ? styles.statProfit : styles.statLoss}`}>
            {isPositive ? '+' : ''}${Math.abs(stats.change).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Return</span>
          <span className={`${styles.statValue} ${isPositive ? styles.statProfit : styles.statLoss}`}>
            {isPositive ? '+' : ''}{stats.changePercent.toFixed(2)}%
          </span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statLabel}>High</span>
          <span className={`${styles.statValue} ${styles.statNeutral}`}>
            ${stats.high.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Low</span>
          <span className={`${styles.statValue} ${styles.statNeutral}`}>
            ${stats.low.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
