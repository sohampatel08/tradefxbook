'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy } from 'lucide-react';
import { formatCurrency } from '@/lib/utils/calculations';
import styles from './Leaderboard.module.css';

/* ─── Types ─────────────────────────────────────────── */
interface LeaderboardUser {
  rank: number;
  username: string;
  initials: string;
  winRate: number;
  netPnl: number;
}

type Timeframe = 'week' | 'allTime';

/* ─── Mock Data ─────────────────────────────────────── */
const WEEK_DATA: LeaderboardUser[] = [
  { rank: 1, username: 'FX_Sniper', initials: 'FS', winRate: 84.5, netPnl: 1420.0 },
  { rank: 2, username: 'PipsQueen', initials: 'PQ', winRate: 78.2, netPnl: 980.5 },
  { rank: 3, username: 'BullTrader', initials: 'BT', winRate: 72.1, netPnl: 750.0 },
  { rank: 4, username: 'AlgoSlayer', initials: 'AS', winRate: 68.0, netPnl: 510.2 },
  { rank: 5, username: 'WaveRider', initials: 'WR', winRate: 64.3, netPnl: 340.0 },
];

const ALL_TIME_DATA: LeaderboardUser[] = [
  { rank: 1, username: 'PipsQueen', initials: 'PQ', winRate: 81.3, netPnl: 12540.0 },
  { rank: 2, username: 'FX_Sniper', initials: 'FS', winRate: 79.5, netPnl: 9840.5 },
  { rank: 3, username: 'WaveRider', initials: 'WR', winRate: 75.0, netPnl: 7210.0 },
  { rank: 4, username: 'BullTrader', initials: 'BT', winRate: 71.4, netPnl: 6500.0 },
  { rank: 5, username: 'AlgoSlayer', initials: 'AS', winRate: 66.8, netPnl: 4890.2 },
];

/* ─── Framer Motion Orchestrations ──────────────────── */
const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
};

const rowVariants = {
  hidden: { opacity: 0, x: -10 },
  show: { opacity: 1, x: 0, transition: { type: 'spring' as const, stiffness: 200, damping: 20 } },
};

/* ─── Component ─────────────────────────────────────── */
export default function Leaderboard() {
  const [timeframe, setTimeframe] = useState<Timeframe>('week');
  const activeData = timeframe === 'week' ? WEEK_DATA : ALL_TIME_DATA;

  return (
    <div className={styles.container}>
      {/* Header & Toggle */}
      <div className={styles.header}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Trophy size={16} style={{ color: 'rgb(251, 191, 36)' }} />
          <span className={styles.title}>Top Traders</span>
        </div>
        <div className={styles.toggleContainer}>
          <button
            className={`${styles.toggleBtn} ${
              timeframe === 'week' ? styles.toggleBtnActive : ''
            }`}
            onClick={() => setTimeframe('week')}
          >
            This Week
          </button>
          <button
            className={`${styles.toggleBtn} ${
              timeframe === 'allTime' ? styles.toggleBtnActive : ''
            }`}
            onClick={() => setTimeframe('allTime')}
          >
            All Time
          </button>
        </div>
      </div>

      {/* Ranks list */}
      <motion.div
        className={styles.list}
        variants={containerVariants}
        initial="hidden"
        animate="show"
        key={timeframe} // Triggers animation on tab toggle
      >
        {activeData.map((user) => {
          const isRank1 = user.rank === 1;
          const isRank2 = user.rank === 2;
          const isRank3 = user.rank === 3;

          const rowClass = isRank1
            ? styles.rank1
            : isRank2
            ? styles.rank2
            : isRank3
            ? styles.rank3
            : '';

          const badgeClass = isRank1
            ? styles.badgeGold
            : isRank2
            ? styles.badgeSilver
            : isRank3
            ? styles.badgeBronze
            : '';

          return (
            <motion.div
              key={user.username}
              className={`${styles.row} ${rowClass}`}
              variants={rowVariants}
            >
              {/* Rank Number */}
              <div className={`${styles.rankBadge} ${badgeClass}`}>
                #{user.rank}
              </div>

              {/* Username + Avatar */}
              <div className={styles.userCell}>
                <div className={styles.avatar}>{user.initials}</div>
                <span className={styles.username}>{user.username}</span>
              </div>

              {/* Stats */}
              <div className={styles.statsCell}>
                <span className={styles.winRate}>{user.winRate.toFixed(1)}% WR</span>
                <span className={styles.pnl}>+{formatCurrency(user.netPnl)}</span>
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
