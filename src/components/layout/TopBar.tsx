'use client';

import { Search, Bell, TrendingUp, Target, Activity, Sun, Moon } from 'lucide-react';
import { motion } from 'framer-motion';
import { mockUser } from '@/lib/mock/data';
import { useAuth } from '@/lib/firebase/AuthContext';
import { useTheme } from '@/components/common/ThemeProvider';
import styles from './TopBar.module.css';

export default function TopBar() {
  const { profile } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const stats = profile?.stats || mockUser.stats;
  const displayName = profile?.displayName || mockUser.displayName;

  const initials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'TR';

  return (
    <header className={styles.topbar}>
      {/* ── Left: Global Search ──────────────────────── */}
      <div className={styles.left}>
        <div className={styles.searchContainer}>
          <Search size={16} className={styles.searchIcon} />
          <input
            id="global-search"
            type="text"
            placeholder="Search trades, tickers, notes..."
            className={styles.searchInput}
            autoComplete="off"
          />
          <kbd className={styles.searchKbd}>⌘K</kbd>
        </div>
      </div>

      {/* ── Center: Quick Stats ──────────────────────── */}
      <div className={styles.center}>
        <motion.div
          className={`${styles.quickStat} ${styles.profitBorder}`}
          whileHover={{ y: -2 }}
          transition={{ type: 'spring' as const, stiffness: 400, damping: 25 }}
        >
          <TrendingUp size={14} />
          <span className={styles.statLabel}>P&L</span>
          <span
            className={styles.statValue}
            style={{
              color: stats.totalPnl >= 0
                ? 'var(--color-profit)'
                : 'var(--color-loss)',
            }}
          >
            {stats.totalPnl >= 0 ? '+' : ''}
            {stats.totalPnl.toLocaleString('en-US', {
              style: 'currency',
              currency: 'USD',
            })}
          </span>
        </motion.div>

        <motion.div
          className={styles.quickStat}
          whileHover={{ y: -2 }}
          transition={{ type: 'spring' as const, stiffness: 400, damping: 25 }}
        >
          <Target size={14} />
          <span className={styles.statLabel}>Win Rate</span>
          <span className={styles.statValue}>{stats.winRate}%</span>
        </motion.div>

        <motion.div
          className={styles.quickStat}
          whileHover={{ y: -2 }}
          transition={{ type: 'spring' as const, stiffness: 400, damping: 25 }}
        >
          <Activity size={14} />
          <span className={styles.statLabel}>Open</span>
          <span className={styles.statValue}>3</span>
        </motion.div>

        {/* Live Sync Indicator */}
        <div className={styles.liveSync}>
          <div className={styles.liveDot} />
          <span>Live</span>
        </div>
      </div>

      {/* ── Right: Actions ───────────────────────────── */}
      <div className={styles.right}>
        {/* Theme Toggle */}
        <motion.button
          className={styles.iconBtn}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          onClick={toggleTheme}
          whileHover={{ y: -2, rotate: 15 }}
          whileTap={{ scale: 0.9 }}
          transition={{ type: 'spring' as const, stiffness: 400, damping: 25 }}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </motion.button>

        <motion.button
          className={styles.iconBtn}
          aria-label="Notifications"
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.95 }}
          transition={{ type: 'spring' as const, stiffness: 400, damping: 25 }}
        >
          <Bell size={18} />
          <span className={styles.notifBadge} />
        </motion.button>

        <div className={styles.avatarBtn} title={displayName}>
          {initials}
        </div>
      </div>
    </header>
  );
}

