'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MoreHorizontal, Loader2 } from 'lucide-react';
import { useAuth } from '@/lib/firebase/AuthContext';
import { getTrades } from '@/lib/firebase/firestore';
import { formatCurrency } from '@/lib/utils/calculations';
import styles from './TradeTable.module.css';

/* ─── Types ─────────────────────────────────────────── */
export interface TradeItem {
  id: string;
  symbol: string;
  type: 'Buy' | 'Sell';
  openTime: string;
  closeTime: string;
  lots: number;
  netPnl: number;
}

/* ─── Helper for Date Formatting ────────────────────── */
function formatDate(dateString: string): string {
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return 'N/A';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
}

export interface TradeTableProps {
  onSelectTrade?: (trade: TradeItem) => void;
}

/* ─── Component ─────────────────────────────────────── */
export default function TradeTable({ onSelectTrade }: TradeTableProps) {
  const { user } = useAuth();
  const [trades, setTrades] = useState<TradeItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    
    const uid = user.uid;
    let active = true;
    
    async function fetchUserTrades() {
      try {
        setLoading(true);
        const fetched = await getTrades(uid, 100);
        
        if (active) {
          const mapped = fetched.map((t) => ({
            id: t.id,
            symbol: t.symbol,
            type: (t.type === 'buy' ? 'Buy' : 'Sell') as 'Buy' | 'Sell',
            openTime: t.openTime instanceof Date ? t.openTime.toISOString() : new Date(t.openTime).toISOString(),
            closeTime: t.closeTime instanceof Date ? t.closeTime.toISOString() : new Date(t.closeTime).toISOString(),
            lots: t.lotSize,
            netPnl: t.pnl + (t.commission || 0) + (t.swap || 0),
          }));
          setTrades(mapped);
        }
      } catch (err) {
        console.error('Failed to load user trades for table:', err);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }
    
    fetchUserTrades();
    
    return () => {
      active = false;
    };
  }, [user]);

  if (loading) {
    return (
      <div className={styles.loadingWrapper} style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
        <Loader2 className={styles.spinner} size={24} style={{ animation: 'spin 1.5s linear infinite', color: 'var(--accent-blue)' }} />
      </div>
    );
  }

  if (trades.length === 0) {
    return (
      <div className={styles.emptyWrapper} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
        No historical trades found. Sync your account or upload a statement to begin.
      </div>
    );
  }

  return (
    <div className={styles.tableContainer}>
      <div className={styles.scrollWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={styles.textLeft}>Symbol</th>
              <th className={styles.textLeft}>Side</th>
              <th className={styles.textLeft}>Open Date</th>
              <th className={styles.textLeft}>Close Date</th>
              <th className={styles.textRight}>Lot Size</th>
              <th className={styles.textRight}>Net P&L</th>
              <th className={styles.textCenter}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {trades.map((trade) => {
              const isProfit = trade.netPnl >= 0;
              const isBuy = trade.type === 'Buy';

              return (
                <motion.tr
                  key={trade.id}
                  whileHover={{ backgroundColor: 'rgba(255, 255, 255, 0.03)' }}
                  transition={{ duration: 0.15 }}
                  onClick={() => onSelectTrade?.(trade)}
                  style={{ cursor: onSelectTrade ? 'pointer' : 'default' }}
                >
                  <td style={{ fontWeight: 600 }}>{trade.symbol}</td>
                  <td>
                    <span className={`${styles.badge} ${isBuy ? styles.badgeLong : styles.badgeShort}`}>
                      {isBuy ? 'Long' : 'Short'}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>{formatDate(trade.openTime)}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{formatDate(trade.closeTime)}</td>
                  <td className={styles.textRight}>{trade.lots.toFixed(2)}</td>
                  <td className={`${styles.textRight} ${isProfit ? styles.pnlProfit : styles.pnlLoss}`}>
                    {isProfit ? '+' : ''}
                    {formatCurrency(trade.netPnl)}
                  </td>
                  <td className={styles.actionsCell}>
                    <button
                      className={styles.actionBtn}
                      aria-label="More options"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectTrade?.(trade);
                      }}
                    >
                      <MoreHorizontal size={16} />
                    </button>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
