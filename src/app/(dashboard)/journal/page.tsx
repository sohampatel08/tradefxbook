'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, SlidersHorizontal } from 'lucide-react';
import TradeTable, { TradeItem } from '@/components/trades/TradeTable';
import TradeJournalModal from '@/components/trades/TradeJournalModal';
import styles from './page.module.css';

/* ─── Framer Motion Page Transition ─────────────────── */
const pageEntrance = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.35,
      ease: 'easeOut' as const,
    },
  },
};

export default function JournalPage() {
  const [selectedTrade, setSelectedTrade] = useState<TradeItem | null>(null);

  return (
    <motion.div
      className={styles.journalContainer}
      variants={pageEntrance}
      initial="hidden"
      animate="visible"
    >
      {/* ── Header Area ───────────────────────────────── */}
      <div className={styles.headerRow}>
        <div className={styles.titleGroup}>
          <h1>Trade Journal</h1>
          <p>Analyze, filter, and document your historical trade execution</p>
        </div>
        <button className={styles.logBtn} onClick={() => {
          // Placeholder action to open modal with a blank/default trade state if needed
          setSelectedTrade({
            id: 'manual-log',
            symbol: 'EURUSD',
            type: 'Buy',
            openTime: new Date().toISOString(),
            closeTime: new Date().toISOString(),
            lots: 1.0,
            netPnl: 0.0,
          });
        }}>
          <Plus size={16} />
          Log Manual Trade
        </button>
      </div>

      {/* ── Filter Bar (Placeholder) ─────────────────── */}
      <div className={styles.filterBar}>
        <div className={styles.searchWrapper}>
          <Search size={16} className={styles.searchIcon} />
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Search ticker..."
            aria-label="Search ticker"
          />
        </div>
        <button className={styles.filterBtn} aria-label="Toggle Filters">
          <SlidersHorizontal size={16} />
          Filter
        </button>
      </div>

      {/* ── Main Content: Trade Table ─────────────────── */}
      <TradeTable onSelectTrade={setSelectedTrade} />

      {/* ── Slide-out Journal Modal ───────────────────── */}
      <TradeJournalModal
        isOpen={!!selectedTrade}
        onClose={() => setSelectedTrade(null)}
        trade={selectedTrade}
      />
    </motion.div>
  );
}
